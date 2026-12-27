import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { Layout } from './ui/Layout'
import { Loading } from './ui/components'
import { ToastProvider } from './ui/Toast'
import type { Perfil } from './types'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Alunos from './pages/Alunos'
import AlunoFicha from './pages/AlunoFicha'
import Ocorrencias from './pages/Ocorrencias'
import OcorrenciaForm from './pages/OcorrenciaForm'
import OcorrenciaDetalhe from './pages/OcorrenciaDetalhe'
import Medidas from './pages/Medidas'
import Encarregados from './pages/Encarregados'
import Reunioes from './pages/Reunioes'
import Notificacoes from './pages/Notificacoes'
import Relatorios from './pages/Relatorios'
import Estrutura from './pages/Estrutura'
import Catalogos from './pages/Catalogos'
import Utilizadores from './pages/Utilizadores'
import Auditoria from './pages/Auditoria'
import Conta from './pages/Conta'

function Privado({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <Loading texto="A verificar a sessão…" />
  if (!user) return <Navigate to="/entrar" replace state={{ de: loc.pathname + loc.search }} />
  return <>{children}</>
}

function Perfis({ perfis, children }: { perfis: Perfil[]; children: ReactNode }) {
  const { user } = useAuth()
  if (!user || !perfis.includes(user.perfil)) {
    return (
      <div className="page">
        <h1 tabIndex={-1} id="titulo-pagina">Sem permissão</h1>
        <p>O seu perfil não tem acesso a esta página.</p>
      </div>
    )
  }
  return <>{children}</>
}

const COORD: Perfil[] = ['COORDENADOR']
const LEITURA: Perfil[] = ['COORDENADOR', 'DIRECCAO']
const ADMIN: Perfil[] = ['ADMINISTRADOR']
const ADMIN_COORD: Perfil[] = ['ADMINISTRADOR', 'COORDENADOR']

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/entrar" element={<Login />} />
            <Route element={<Privado><Layout /></Privado>}>
              <Route index element={<Dashboard />} />
              <Route path="alunos" element={<Alunos />} />
              <Route path="alunos/:id" element={<AlunoFicha />} />
              <Route path="ocorrencias" element={<Perfis perfis={LEITURA}><Ocorrencias /></Perfis>} />
              <Route path="ocorrencias/nova" element={<Perfis perfis={COORD}><OcorrenciaForm /></Perfis>} />
              <Route path="ocorrencias/:id" element={<Perfis perfis={LEITURA}><OcorrenciaDetalhe /></Perfis>} />
              <Route path="ocorrencias/:id/editar" element={<Perfis perfis={COORD}><OcorrenciaForm /></Perfis>} />
              <Route path="medidas" element={<Perfis perfis={LEITURA}><Medidas /></Perfis>} />
              <Route path="encarregados" element={<Perfis perfis={ADMIN_COORD}><Encarregados /></Perfis>} />
              <Route path="reunioes" element={<Perfis perfis={COORD}><Reunioes /></Perfis>} />
              <Route path="notificacoes" element={<Perfis perfis={COORD}><Notificacoes /></Perfis>} />
              <Route path="relatorios" element={<Perfis perfis={LEITURA}><Relatorios /></Perfis>} />
              <Route path="estrutura" element={<Perfis perfis={ADMIN}><Estrutura /></Perfis>} />
              <Route path="catalogos" element={<Perfis perfis={ADMIN}><Catalogos /></Perfis>} />
              <Route path="utilizadores" element={<Perfis perfis={ADMIN}><Utilizadores /></Perfis>} />
              <Route path="auditoria" element={<Perfis perfis={ADMIN}><Auditoria /></Perfis>} />
              <Route path="conta" element={<Conta />} />
              <Route path="*" element={<div className="page"><h1 tabIndex={-1} id="titulo-pagina">Página não encontrada</h1><p>O endereço que abriu não existe.</p></div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
