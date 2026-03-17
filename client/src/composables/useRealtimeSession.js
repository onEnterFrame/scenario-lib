import { ref, readonly, onUnmounted } from 'vue'
import { api } from './useApi'

export function useRealtimeSession() {
  const status = ref('idle')
  const transcript = ref([])
  const isConnected = ref(false)
  const error = ref(null)

  let peerConnection = null
  let mediaStream = null
  let dataChannel = null
  let audioElement = null

  function addTranscriptEntry(speaker, text, isFinal = false) {
    const entry = {
      id: Date.now() + Math.random(),
      speaker,
      text,
      timestamp: new Date().toISOString(),
      isFinal,
    }
    transcript.value = [...transcript.value, entry]
    return entry
  }

  function updateLastEntry(speaker, text, isFinal = false) {
    const entries = [...transcript.value]
    const lastIndex = entries.findLastIndex((e) => e.speaker === speaker && !e.isFinal)
    if (lastIndex >= 0) {
      entries[lastIndex] = { ...entries[lastIndex], text, isFinal }
      transcript.value = entries
    } else {
      addTranscriptEntry(speaker, text, isFinal)
    }
  }

  function handleDataChannelMessage(event) {
    try {
      const msg = JSON.parse(event.data)

      switch (msg.type) {
        case 'response.audio_transcript.delta':
          updateLastEntry('character', msg.delta || '')
          break

        case 'response.audio_transcript.done':
          updateLastEntry('character', msg.transcript || '', true)
          break

        case 'conversation.item.input_audio_transcription.completed':
          addTranscriptEntry('learner', msg.transcript || '', true)
          break

        case 'conversation.item.input_audio_transcription.delta':
          updateLastEntry('learner', msg.delta || '')
          break

        case 'error':
          error.value = msg.error?.message || 'Realtime session error'
          break

        case 'session.created':
        case 'session.updated':
          break
      }
    } catch {
      /* ignore non-JSON messages */
    }
  }

  async function connect(rolePlayId) {
    if (status.value !== 'idle') return

    status.value = 'connecting'
    error.value = null
    transcript.value = []

    try {
      const secretData = await api.post('realtime/client-secret', { rolePlayId })
      const { clientSecret } = secretData

      peerConnection = new RTCPeerConnection()

      audioElement = document.createElement('audio')
      audioElement.autoplay = true

      peerConnection.ontrack = (event) => {
        audioElement.srcObject = event.streams[0]
      }

      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const audioTrack = mediaStream.getAudioTracks()[0]
      peerConnection.addTrack(audioTrack, mediaStream)

      dataChannel = peerConnection.createDataChannel('oai-events')
      dataChannel.onmessage = handleDataChannelMessage

      dataChannel.onopen = () => {
        const sessionConfig = {
          type: 'session.update',
          session: {
            input_audio_transcription: {
              model: 'whisper-1',
            },
          },
        }
        dataChannel.send(JSON.stringify(sessionConfig))
      }

      const offer = await peerConnection.createOffer()
      await peerConnection.setLocalDescription(offer)

      const sdpResponse = await fetch(
        'https://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${clientSecret}`,
            'Content-Type': 'application/sdp',
          },
          body: offer.sdp,
        }
      )

      if (!sdpResponse.ok) {
        throw new Error('Failed to establish realtime connection')
      }

      const answerSdp = await sdpResponse.text()
      await peerConnection.setRemoteDescription({
        type: 'answer',
        sdp: answerSdp,
      })

      status.value = 'live'
      isConnected.value = true
    } catch (e) {
      status.value = 'idle'
      error.value = e.message || 'Failed to connect'
      cleanup()
      throw e
    }
  }

  function cleanup() {
    if (dataChannel) {
      dataChannel.close()
      dataChannel = null
    }

    if (peerConnection) {
      peerConnection.close()
      peerConnection = null
    }

    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop())
      mediaStream = null
    }

    if (audioElement) {
      audioElement.srcObject = null
      audioElement = null
    }

    isConnected.value = false
  }

  async function disconnect() {
    status.value = 'ending'
    cleanup()
    status.value = 'done'
  }

  function getTranscript() {
    return transcript.value
      .filter((e) => e.isFinal)
      .map((e) => ({
        speaker: e.speaker,
        text: e.text,
        timestamp: e.timestamp,
      }))
  }

  onUnmounted(() => {
    cleanup()
  })

  return {
    status: readonly(status),
    transcript: readonly(transcript),
    isConnected: readonly(isConnected),
    error: readonly(error),
    connect,
    disconnect,
    getTranscript,
  }
}
