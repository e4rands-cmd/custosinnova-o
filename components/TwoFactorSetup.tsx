import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Smartphone, Copy, CheckCircle, AlertCircle, Shield } from 'lucide-react'

export default function TwoFactorSetup() {
  const { enrollTOTP, verifyTOTP, refreshMFAStatus } = useAuth()
  const [step, setStep] = useState<'idle' | 'scanning' | 'verifying'>('idle')
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [factorId, setFactorId] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleEnroll = async () => {
    setLoading(true)
    setError(null)

    const { qrCode: qr, error: enrollError } = await enrollTOTP()

    if (enrollError || !qr) {
      setError(enrollError || 'Erro ao gerar QR code')
      setLoading(false)
      return
    }

    setQrCode(qr)
    setStep('scanning')
    setLoading(false)
  }

  const handleVerify = async () => {
    if (!factorId || code.length !== 6) return

    setLoading(true)
    setError(null)

    const { error: verifyError } = await verifyTOTP(factorId, code)

    if (verifyError) {
      setError('Código inválido. Tenta novamente.')
      setLoading(false)
      return
    }

    await refreshMFAStatus()
    setStep('idle')
    setQrCode(null)
    setFactorId(null)
    setCode('')
    setLoading(false)
  }

  const handleCopySecret = () => {
    if (qrCode) {
      navigator.clipboard.writeText(qrCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Shield className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-800">Autenticação de 2 Fatores</h3>
          <p className="text-sm text-slate-500">Protege a tua conta com código de verificação</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {step === 'idle' && (
        <button
          onClick={handleEnroll}
          disabled={loading}
          className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Smartphone className="w-4 h-4" />
              Ativar 2FA
            </>
          )}
        </button>
      )}

      {step === 'scanning' && qrCode && (
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-sm text-slate-600 mb-4">
              Abre a aplicação de autenticação (Google Authenticator, Authy, etc.) e escaneia o QR code:
            </p>

            <div className="flex justify-center mb-4">
              <div className="p-4 bg-white rounded-xl border-2 border-slate-200">
                <img src={qrCode} alt="QR Code 2FA" className="w-48 h-48" />
              </div>
            </div>

            <button
              onClick={handleCopySecret}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 mx-auto mb-4"
            >
              {copied ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copiar código manualmente
                </>
              )}
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Insere o código de 6 dígitos da aplicação
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full px-4 py-3 text-center text-2xl tracking-[0.5em] font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="000000"
              maxLength={6}
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => { setStep('idle'); setQrCode(null); setCode(''); setError(null) }}
              className="flex-1 py-2 px-4 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleVerify}
              disabled={loading || code.length !== 6}
              className="flex-1 py-2 px-4 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Verificar
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}