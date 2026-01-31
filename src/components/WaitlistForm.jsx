import React, {useState} from 'react'
import VideoRecorder from './VideoRecorder'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { PutCommand } from '@aws-sdk/lib-dynamodb'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

export default function WaitlistForm(){
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [contact, setContact] = useState('')
  const [other, setOther] = useState('')
  const [videoBlob, setVideoBlob] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  // AWS Config - Add your credentials here
  const AWS_REGION = import.meta.env.VITE_AWS_REGION || 'us-east-1'
  const AWS_ACCESS_KEY = import.meta.env.VITE_AWS_ACCESS_KEY
  const AWS_SECRET_KEY = import.meta.env.VITE_AWS_SECRET_KEY
  const S3_BUCKET_URL = import.meta.env.VITE_S3_BUCKET_URL || 'https://your-bucket.s3.amazonaws.com'
  const DYNAMODB_TABLE = import.meta.env.VITE_DYNAMODB_TABLE || 'WaitlistSubmissions'

  const awsCredentials = {
    accessKeyId: AWS_ACCESS_KEY,
    secretAccessKey: AWS_SECRET_KEY
  }

  const dynamodbClient = new DynamoDBClient({
    region: AWS_REGION,
    credentials: awsCredentials
  })

  const s3Client = new S3Client({
    region: AWS_REGION,
    credentials: awsCredentials
  })

  const onRecorded = (blob)=>{
    setVideoBlob(blob)
  }

  async function handleSubmit(e){
    e.preventDefault()
    if(!name || !email) return alert('Name and email required')
    
    setLoading(true)
    setMessage(null)
    
    try{
      let videoUrl = null

      // Upload video to S3 if blob exists
      if(videoBlob){
        const sanitizedName = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
        const sanitizedEmail = email.toLowerCase().replace(/[^a-z0-9.]/g, '').split('@')[0]
        const timestamp = Date.now()
        const filename = `${sanitizedName}-${sanitizedEmail}-${timestamp}.webm`
        const bucketName = S3_BUCKET_URL.split('//')[1].split('.')[0]
        
        const arrayBuffer = await videoBlob.arrayBuffer()
        const uint8Array = new Uint8Array(arrayBuffer)
        
        await s3Client.send(new PutObjectCommand({
          Bucket: bucketName,
          Key: filename,
          Body: uint8Array,
          ContentType: 'video/webm'
        }))
        
        videoUrl = `${S3_BUCKET_URL.endsWith('/')?S3_BUCKET_URL:S3_BUCKET_URL+'/'}${filename}`
        setMessage('✓ Video uploaded to S3')
      }

      // Write to DynamoDB directly
      const payload = {
        id: `${Date.now()}`,
        name, 
        email, 
        contact, 
        other, 
        videoUrl, 
        timestamp: new Date().toISOString()
      }
      
      await dynamodbClient.send(new PutCommand({
        TableName: DYNAMODB_TABLE,
        Item: payload
      }))
      
      setMessage('✓ Data saved to DynamoDB')
      
      // Reset form
      setName('')
      setEmail('')
      setContact('')
      setOther('')
      setVideoBlob(null)
      setSubmitted(true)
      setTimeout(()=>setSubmitted(false), 4000)
    }catch(err){
      console.error(err)
      setMessage(`❌ Error: ${err.message}`)
    }finally{
      setLoading(false)
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <div className="form-section">
        <div className="section-title">📋 Your Details</div>
        
        <label className="field">
          <div className="label">Full Name</div>
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="Enter your full name" required />
        </label>

        <div className="row">
          <label className="field">
            <div className="label">Email Address</div>
            <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" type="email" required />
          </label>

          <label className="field">
            <div className="label">Phone Number</div>
            <input value={contact} onChange={e=>setContact(e.target.value)} placeholder="(555) 000-0000" />
          </label>
        </div>
      </div>

      <div className="form-section">
        <div className="section-title">🎥 Record Your Story</div>
        <div className="sublabel">Tell us who you are, what you've built, and what you've learned</div>
        <VideoRecorder onRecorded={onRecorded} maxSeconds={60} />
      </div>

      <div className="form-section">
        <label className="field">
          <div className="label">Additional Information</div>
          <textarea value={other} onChange={e=>setOther(e.target.value)} placeholder="Share portfolio links, notable achievements, relevant experience, certifications, or anything else you'd like us to know..." />
          <div className="sublabel">Optional • Add links, projects, internships, and achievements</div>
        </label>
      </div>

      <div className="button-group">
        <button type="submit" className="btn primary" disabled={loading}>
          {loading ? '⏳ Submitting Application...' : '✓ Submit Application'}
        </button>
      </div>

      {submitted && <div className="message success">✅ Your application has been received! We'll review it shortly.</div>}
      {message && !submitted && <div className="message error">{message}</div>}
    </form>
  )
}
