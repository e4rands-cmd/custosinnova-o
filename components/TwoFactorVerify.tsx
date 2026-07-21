import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Shield, AlertCircle } from 'lucide-react'

export default function TwoFactorVerify() {
  const { verifyTOTP, enrolledFactors } = useAuth()
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleVerify = async () => {
    if (enrolledFactors.length === 0 || code.length !== 6) return

    setLoading(true)
    setError(null)

    const factor = enrolledFactors[0]
    const { error: verifyError } = await verifyTOTP(factor.id, code)

    if (verifyError) {
      setError('Código inválido. Tenta novamente.')
      setLoading(false)
      return
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Verificação em 2 Passos</h1>
          <p className="text-slate-400">Insere o código da tua aplicação de autenticação</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Código de verificação
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-4 py-4 text-center text-3xl tracking-[0.5em] font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="000000"
                maxLength={6}
                autoFocus
              />
              <p className="mt-2 text-sm text-slate-500 text-center">
                Abre a aplicação de autenticação e insere o código de 6 dígitos
              </p>
            </div>

            <button
              onClick={handleVerify}
              disabled={loading || code.length !== 6}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Verificar'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}