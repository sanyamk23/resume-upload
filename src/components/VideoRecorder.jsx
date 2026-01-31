import React, {useRef, useState, useEffect} from 'react'

export default function VideoRecorder({onRecorded, maxSeconds = 60}){
  const videoRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const [stream, setStream] = useState(null)
  const [recording, setRecording] = useState(false)
  const [chunks, setChunks] = useState([])
  const [time, setTime] = useState(0)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const timerRef = useRef(null)

  useEffect(()=>{ return () => { if(stream) { stream.getTracks().forEach(t=>t.stop()) } } }, [stream])

  const startCamera = async ()=>{
    if(stream) return
    try{
      const s = await navigator.mediaDevices.getUserMedia({video:true,audio:true})
      setStream(s)
      if(videoRef.current) videoRef.current.srcObject = s
      setIsPlaying(false)
    }catch(e){
      alert('Camera access denied or not available.')
    }
  }

  const startRecording = async ()=>{
    await startCamera()
    setChunks([])
    const options = {mimeType: 'video/webm;codecs=vp8,opus'}
    const mr = new MediaRecorder(stream || videoRef.current.srcObject, options)
    mediaRecorderRef.current = mr
    mr.ondataavailable = e => { if(e.data && e.data.size>0) setChunks(prev => [...prev, e.data]) }
    mr.start(100)
    setRecording(true)
    setTime(0)
    timerRef.current = setInterval(()=>{
      setTime(t=>{
        if(t+1 >= maxSeconds){ 
          setTimeout(stopRecording, 100)
          return t+1 
        }
        return t+1
      })
    },1000)
  }

  const stopRecording = ()=>{
    if(!mediaRecorderRef.current) return
    mediaRecorderRef.current.stop()
    clearInterval(timerRef.current)
    setRecording(false)
    
    // Stop all media tracks (camera and mic)
    if(stream){
      stream.getTracks().forEach(track => track.stop())
      setStream(null)
    }
    
    const blob = new Blob(chunks, {type: 'video/webm'})
    const url = URL.createObjectURL(blob)
    setPreviewUrl(url)
    onRecorded && onRecorded(blob)
  }

  const togglePlayback = ()=>{
    if(videoRef.current){
      if(isPlaying){
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const reset = ()=>{
    setChunks([])
    setPreviewUrl(null)
    setTime(0)
    setIsPlaying(false)
  }

  return (
    <div className="recorder">
      <div className="recorder-video">
        <video ref={videoRef} autoPlay playsInline muted={!previewUrl} src={previewUrl||undefined}></video>
      </div>

      <div className="recorder-controls">
        {!recording && !previewUrl && (
          <>
            <div style={{background: '#eff6ff', padding: '16px', borderRadius: '12px', marginBottom: '16px', border: '1px solid #bfdbfe'}}>
              <div style={{fontSize: '12px', fontWeight: '600', color: '#1e40af', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px'}}>What to include</div>
              <ul style={{fontSize: '13px', color: '#1e3a8a', lineHeight: '1.6', marginLeft: '16px', margin: '0'}}>
                <li>Introduce yourself briefly</li>
                <li>Share projects you've built</li>
                <li>Mention internships or work experience</li>
              </ul>
            </div>
            <button type="button" className="btn primary" onClick={startRecording} style={{width: '100%'}}>🎬 Start Recording</button>
            <div className="recorder-info">30–60 seconds • Max 1 minute</div>
          </>
        )}

        {recording && (
          <>
            <div className="timer">{time}s / {maxSeconds}s</div>
            <button type="button" className="btn danger" onClick={stopRecording} style={{width: '100%'}}>⏹ Stop Recording</button>
            <div className="recorder-info">Recording in progress...</div>
          </>
        )}

        {previewUrl && (
          <>
            <div style={{background: '#f0fdf4', padding: '10px 12px', borderRadius: '10px', border: '1px solid #86efac', marginBottom: '12px', fontSize: '12px', color: '#166534', fontWeight: '600', textAlign: 'center'}}>✓ Video recorded successfully</div>
            <button type="button" className="btn primary" onClick={togglePlayback} style={{width: '100%', background: isPlaying ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'}}>
              {isPlaying ? '⏸ Pause Video' : '▶ Review Video'}
            </button>
            <button type="button" className="btn secondary" onClick={()=>{const a = document.createElement('a'); a.href=previewUrl; a.download='intro.webm'; a.click()}} style={{width: '100%'}}>📥 Download</button>
            <button type="button" className="btn danger" onClick={reset} style={{width: '100%'}}>🔄 Remove & Record Again</button>
            <div className="recorder-info">Ready to submit</div>
          </>
        )}
      </div>
    </div>
  )
}
