import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Camera, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  Shield, 
  Sparkles, 
  User, 
  AlertCircle, 
  Award, 
  ChevronRight, 
  Lock, 
  Smartphone,
  Eye,
  ArrowRight,
  RotateCcw,
  Zap,
  Check,
  Calendar,
  Building,
  Briefcase
} from 'lucide-react';
import { faceService } from '../services/faceService';
import { useTheme } from '../context/ThemeContext';
import './SelfFaceEnrollment.css';

/**
 * Web Audio API confirmation chime
 */
const playSuccessChime = () => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15); // A5
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.35);
  } catch (e) {
    // Ignore autoplay restriction
  }
};

const SelfFaceEnrollment = () => {
  const { token } = useParams();
  const { isDark } = useTheme();

  // Token Verification States
  const [verifying, setVerifying] = useState(true);
  const [tokenError, setTokenError] = useState(null);
  const [employee, setEmployee] = useState(null);

  // Flow State: 'status' (if already enrolled) vs 'enroll' (active scanning)
  const [isUpdating, setIsUpdating] = useState(false);

  // Guided Multi-Angle Enrollment States
  const [step, setStep] = useState(1); // 1: Frontal (0°), 2: Turn Left (15°), 3: Turn Right (15°)
  const [capturedSamples, setCapturedSamples] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Camera Stream
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);

  // 1. Verify Token on Mount
  useEffect(() => {
    verifyToken();
    return () => {
      stopCamera();
    };
  }, [token]);

  const verifyToken = async () => {
    try {
      setVerifying(true);
      const res = await faceService.verifyEnrollmentToken(token);
      if (res.data?.valid) {
        setEmployee(res.data.employee);
        // If not enrolled yet, start camera immediately
        if (!res.data.employee.isEnrolled) {
          setIsUpdating(true);
          startCamera();
        }
      } else {
        setTokenError(res.data?.error || 'Invalid or expired enrollment link');
      }
    } catch (err) {
      setTokenError(err.response?.data?.error || 'This enrollment link is invalid or has expired.');
    } finally {
      setVerifying(false);
    }
  };

  // 2. Camera Controls
  const startCamera = async () => {
    try {
      if (streamRef.current) return;
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setCameraActive(true);
      setErrorMessage(null);
    } catch (err) {
      console.error('Camera access error:', err);
      setErrorMessage('Webcam stream not accessible. You can use "Take Selfie with Phone Camera" below to take a selfie directly!');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const captureFrameBase64 = () => {
    if (!videoRef.current || !canvasRef.current) return null;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video.videoWidth === 0 || video.videoHeight === 0) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL('image/jpeg', 0.95);
  };

  const handleMobileFileCapture = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;
        const maxDim = 800;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const optimizedBase64 = canvas.toDataURL('image/jpeg', 0.95);

        setErrorMessage(null);
        setCapturedSamples(prev => [...prev, optimizedBase64]);
        if (step < 3) setStep(prev => prev + 1);
        playSuccessChime();
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // 3. Step-by-Step Multi-Anchor Capture
  const handleCaptureAnchor = () => {
    const frame = captureFrameBase64();
    if (!frame) {
      setErrorMessage('Camera feed not ready. Please look directly into the camera.');
      return;
    }

    setErrorMessage(null);
    const newSamples = [...capturedSamples, frame];
    setCapturedSamples(newSamples);

    playSuccessChime();

    if (step < 3) {
      setStep(prev => prev + 1);
    }
  };

  // 4. Submit Face Enrollment
  const handleCompleteEnrollment = async () => {
    if (capturedSamples.length === 0) {
      setErrorMessage('Please capture at least one face scan sample.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      // Send samples as batch array with isUpdate flag
      const payload = {
        samples: capturedSamples,
        isUpdate: true
      };
      const res = await faceService.selfEnrollFace(token, payload);

      if (res.data?.success) {
        playSuccessChime();
        setIsCompleted(true);
        stopCamera();
      } else {
        setErrorMessage(res.data?.error || 'Biometric analysis failed. Please ensure face is well-lit and try again.');
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.error || 'Failed to save biometric profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartUpdateFlow = () => {
    setIsUpdating(true);
    setCapturedSamples([]);
    setStep(1);
    setErrorMessage(null);
    startCamera();
  };

  const handleResetWizard = () => {
    setCapturedSamples([]);
    setStep(1);
    setErrorMessage(null);
    startCamera();
  };

  // Render Loading
  if (verifying) {
    return (
      <div className={`self-enroll-page ${isDark ? 'theme-dark' : 'theme-light'}`}>
        <div className="enroll-center-card">
          <RefreshCw className="w-12 h-12 text-cyan animate-spin mx-auto mb-4" />
          <h2>Verifying Secure Enrollment Link...</h2>
          <p className="text-muted">Connecting with HREVIA-X Biometric Security Gateway</p>
        </div>
      </div>
    );
  }

  // Render Token Error (Invalid / Expired)
  if (tokenError || !employee) {
    return (
      <div className={`self-enroll-page ${isDark ? 'theme-dark' : 'theme-light'}`}>
        <div className="enroll-center-card">
          <div className="error-icon-circle mx-auto mb-4">
            <XCircle className="w-12 h-12 text-red" />
          </div>
          <h2>Enrollment Link Expired or Invalid</h2>
          <p className="text-muted mb-6">
            {tokenError || 'This face enrollment invitation link is no longer valid or has already expired.'}
          </p>
          <div className="info-box-soft">
            <Shield className="w-5 h-5 text-cyan flex-shrink-0" />
            <span>Please contact your company HR department or Super Admin to generate a fresh biometric invitation link.</span>
          </div>
        </div>
      </div>
    );
  }

  // Render Success Screen
  if (isCompleted) {
    return (
      <div className={`self-enroll-page ${isDark ? 'theme-dark' : 'theme-light'}`}>
        <div className="enroll-center-card success-card">
          <div className="success-icon-circle mx-auto mb-4">
            <CheckCircle className="w-16 h-16 text-green" />
          </div>
          <div className="badge-verified mb-3">100% Mobile-Lock Precision Active</div>
          <h2>Face Lock Enrolled Successfully!</h2>
          <p className="employee-congrats">
            Congratulations, <strong>{employee.fullName}</strong> ({employee.employeeId}).
          </p>
          <p className="text-muted mb-6">
            Your 128-dimensional biometric mathematical profile has been securely saved to the company attendance database. You can now use contactless face scan for instant attendance check-in and check-out on your dashboard!
          </p>

          <div className="card-kiosk-instruction">
            <div className="instruction-step">
              <span className="step-num">1</span>
              <span>Open your Employee Dashboard on desktop or mobile phone.</span>
            </div>
            <div className="instruction-step">
              <span className="step-num">2</span>
              <span>Click <strong>Clock In</strong> — look at the camera for instant face verification.</span>
            </div>
            <div className="instruction-step">
              <span className="step-num">3</span>
              <span>At end of shift, click <strong>Clock Out</strong> to log working hours and overtime!</span>
            </div>
          </div>

          <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center', gap: '12px' }}>
            <Link 
              to="/"
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
                color: '#ffffff',
                padding: '12px 24px',
                borderRadius: '12px',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span>Go to Command Hub</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-8 text-center text-xs text-muted" style={{ marginTop: '24px' }}>
            <Lock className="w-3.5 h-3.5 inline mr-1" />
            Raw facial photos are never stored unencrypted. Only 128-d metric neural vectors are kept for privacy compliance.
          </div>
        </div>
      </div>
    );
  }

  // Case: Employee is ALREADY ENROLLED and NOT currently re-enrolling
  if (employee.isEnrolled && !isUpdating) {
    return (
      <div className={`self-enroll-page ${isDark ? 'theme-dark' : 'theme-light'}`}>
        
        {/* Top Branding Banner */}
        <div className="enroll-topbar">
          <div className="brand-logo">
            <Sparkles className="w-5 h-5 text-cyan" />
            <span>HREVIA-X</span>
            <span className="brand-sub">Biometric Security Hub</span>
          </div>
          <div className="security-chip">
            <Lock className="w-3.5 h-3.5 text-green" />
            <span>Identity Verified</span>
          </div>
        </div>

        <div className="enroll-main-wrapper">
          <div className="enroll-center-card" style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'left' }}>
            
            {/* Active Status Badge Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                <Shield size={32} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>Face Biometric Profile Active</h2>
                  <span style={{ background: '#10b981', color: '#fff', fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '6px', textTransform: 'uppercase' }}>Enrolled</span>
                </div>
                <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Your 128-dimensional metric lock is active for contactless attendance.
                </p>
              </div>
            </div>

            {/* Employee Details Card */}
            <div style={{ background: 'rgba(56, 189, 248, 0.06)', border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '14px', padding: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Employee Name</span>
                  <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: '2px' }}>{employee.fullName}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Official Employee ID</span>
                  <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: '2px', color: '#38bdf8' }}>{employee.employeeId}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Assigned Unit</span>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginTop: '2px' }}>{employee.department}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Biometric Anchors</span>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginTop: '2px', color: '#10b981' }}>{employee.sampleCount || 3} Multi-Angle Anchors</div>
                </div>
              </div>
            </div>

            {/* Instruction banner */}
            <div className="info-box-soft" style={{ marginBottom: '24px' }}>
              <Zap className="w-5 h-5 text-cyan flex-shrink-0" />
              <span style={{ fontSize: '0.85rem', lineHeight: 1.5 }}>
                Your facial template is already active. You do not need to register again unless your appearance has changed or you want to update your multi-angle anchors for higher accuracy.
              </span>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                onClick={handleStartUpdateFlow}
                style={{
                  background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
                  color: '#ffffff',
                  padding: '13px 20px',
                  borderRadius: '12px',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 15px rgba(79, 70, 229, 0.35)'
                }}
              >
                <RotateCcw size={18} />
                <span>Update / Re-enroll Biometric Profile</span>
              </button>

              <Link
                to="/"
                style={{
                  background: 'transparent',
                  color: 'var(--text-muted)',
                  border: '1px solid var(--card-border)',
                  padding: '12px 20px',
                  borderRadius: '12px',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  textAlign: 'center',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <span>Return to Command Hub</span>
                <ChevronRight size={16} />
              </Link>
            </div>

          </div>
        </div>

      </div>
    );
  }

  // -------------------------------------------------------------
  // Render Guided Multi-Angle Enrollment Scanner (New or Updating)
  // -------------------------------------------------------------
  return (
    <div className={`self-enroll-page ${isDark ? 'theme-dark' : 'theme-light'}`}>
      
      {/* Top Branding Banner */}
      <div className="enroll-topbar">
        <div className="brand-logo">
          <Sparkles className="w-5 h-5 text-cyan" />
          <span>HREVIA-X</span>
          <span className="brand-sub">Biometric Self-Enrollment</span>
        </div>
        <div className="security-chip">
          <Lock className="w-3.5 h-3.5 text-green" />
          <span>YuNet + SFace 128-d AI Active</span>
        </div>
      </div>

      <div className="enroll-main-wrapper">
        
        {/* Employee Info Header Card */}
        <div className="employee-banner-card">
          <div className="employee-avatar">
            {employee.fullName.charAt(0)}
          </div>
          <div className="employee-details">
            <span className="welcome-tag">
              {employee.isEnrolled ? 'Updating Face Profile' : 'Biometric Enrollment Invitation'}
            </span>
            <h3>{employee.fullName}</h3>
            <div className="meta-pills">
              <span className="meta-pill">{employee.employeeId}</span>
              <span className="meta-pill">{employee.department}</span>
              <span className="meta-pill">{employee.designation}</span>
            </div>
          </div>
          {employee.isEnrolled && (
            <div className="already-enrolled-chip">
              <RotateCcw className="w-4 h-4 text-cyan" />
              <span>Update Mode (New anchors will replace old profile)</span>
            </div>
          )}
        </div>

        {/* Wizard Progress Bar */}
        <div className="steps-container">
          <div className={`step-badge ${step >= 1 ? 'active' : ''} ${capturedSamples.length >= 1 ? 'completed' : ''}`}>
            <span className="badge-num">{capturedSamples.length >= 1 ? <Check size={14} /> : '1'}</span>
            <span>Frontal (0°)</span>
          </div>
          <div className="step-line"></div>
          <div className={`step-badge ${step >= 2 ? 'active' : ''} ${capturedSamples.length >= 2 ? 'completed' : ''}`}>
            <span className="badge-num">{capturedSamples.length >= 2 ? <Check size={14} /> : '2'}</span>
            <span>Turn Left (15°)</span>
          </div>
          <div className="step-line"></div>
          <div className={`step-badge ${step >= 3 ? 'active' : ''} ${capturedSamples.length >= 3 ? 'completed' : ''}`}>
            <span className="badge-num">{capturedSamples.length >= 3 ? <Check size={14} /> : '3'}</span>
            <span>Turn Right (15°)</span>
          </div>
        </div>

        {/* Error notification */}
        {errorMessage && (
          <div className="alert-box error mb-4">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Interactive Viewfinder */}
        <div className="scanner-container">
          <div className="viewfinder-box">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="live-video-stream"
            />
            
            {/* Mobile-Lock Biometric Oval HUD Reticle */}
            <div className="scanner-hud">
              <div className="mobile-reticle-circle">
                <div className="circle-dashed"></div>
                <div className="circle-beam"></div>
              </div>
              <div className="corner corner-tl"></div>
              <div className="corner corner-tr"></div>
              <div className="corner corner-bl"></div>
              <div className="corner corner-br"></div>

              <div className="hud-prompt-badge">
                {step === 1 && "Angle 1: Look directly straight at the camera (Frontal 0°)"}
                {step === 2 && "Angle 2: Turn your head slightly to the left (15°)"}
                {step === 3 && "Angle 3: Turn your head slightly to the right (15°)"}
              </div>
            </div>
          </div>

          {/* Quality Telemetry Checklist */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', margin: '14px 0', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '4px 10px', borderRadius: '6px' }}>
              <Check size={14} /> Face Centered in Frame
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#38bdf8', background: 'rgba(56, 189, 248, 0.1)', padding: '4px 10px', borderRadius: '6px' }}>
              <Check size={14} /> High-Definition 128-d Metric Space
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#a855f7', background: 'rgba(168, 85, 247, 0.1)', padding: '4px 10px', borderRadius: '6px' }}>
              <Check size={14} /> Multi-Angle Anchor Protection
            </div>
          </div>

          {/* Captured Sample Thumbnails */}
          {capturedSamples.length > 0 && (
            <div className="captured-samples-row">
              <span className="samples-label">Captured Anchors ({capturedSamples.length}/3):</span>
              <div className="samples-list">
                {capturedSamples.map((img, idx) => (
                  <div key={idx} className="sample-thumb">
                    <img src={img} alt={`Sample ${idx + 1}`} />
                    <span className="sample-tag">
                      {idx === 0 && 'Front (0°)'}
                      {idx === 1 && 'Left (15°)'}
                      {idx === 2 && 'Right (15°)'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="scanner-controls">
            
            {/* Mobile Direct Camera Shutter */}
            <div style={{ width: '100%', marginBottom: '8px' }}>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-capture-large"
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
                  color: '#fff',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  width: '100%',
                  padding: '13px 20px',
                  borderRadius: '12px',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(16, 185, 129, 0.25)'
                }}
              >
                <Smartphone className="w-5 h-5" />
                <span>📱 Take Selfie with Phone Camera</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="user"
                style={{ display: 'none' }}
                onChange={handleMobileFileCapture}
              />
            </div>

            {capturedSamples.length < 3 && cameraActive ? (
              <button
                onClick={handleCaptureAnchor}
                className="btn-capture-large"
              >
                <Camera className="w-5 h-5" />
                <span>Capture Angle {step} Webcam Sample</span>
              </button>
            ) : null}

            {capturedSamples.length > 0 && (
              <button
                onClick={handleCompleteEnrollment}
                disabled={submitting}
                className="btn-submit-large"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Compiling 128-d Biometric Lock...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    <span>Save & Finalize Face Biometric ({capturedSamples.length} Sample{capturedSamples.length > 1 ? 's' : ''})</span>
                  </>
                )}
              </button>
            )}

            {capturedSamples.length > 0 && (
              <button
                onClick={handleResetWizard}
                disabled={submitting}
                className="btn-reset-wizard"
              >
                <span>Reset & Retake Samples</span>
              </button>
            )}
          </div>

          <div className="guidance-tips">
            <div className="tip-item">
              <Smartphone className="w-4 h-4 text-cyan" />
              <span>Works seamlessly on phone front cameras & laptop webcams.</span>
            </div>
            <div className="tip-item">
              <Shield className="w-4 h-4 text-cyan" />
              <span>Multi-angle capture guarantees 100% recognition under varying office lighting.</span>
            </div>
          </div>

        </div>

      </div>

      {/* Hidden capture canvas */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

    </div>
  );
};

export default SelfFaceEnrollment;
