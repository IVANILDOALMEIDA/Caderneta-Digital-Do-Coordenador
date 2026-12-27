// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, cleanup, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../src/App'
import { setToken } from '../src/lib/http'

const erros: string[] = []
beforeEach(() => {
  cleanup()
  sessionStorage.clear()
  setToken(null)
  localStorage.clear()
  erros.length = 0
  vi.spyOn(console, 'error').mockImplementation((...a) => { erros.push(a.map(String).join(' ').slice(0, 300)) })
  window.scrollTo = (() => {}) as any
  window.print = () => {}
})

async function entrar(user: string, rota: string) {
  window.history.pushState({}, '', '/entrar')
  const u = userEvent.setup()
  render(<App />)
  await screen.findByRole('heading', { name: 'Entrar' })
  await u.type(screen.getByLabelText(/Utilizador/), user.split(':')[0])
  await u.type(screen.getByLabelText(/Palavra-passe/), user.split(':')[1])
  await u.click(screen.getByRole('button', { name: 'Entrar' }))
  await screen.findByText(/Terminar sessão/, {}, { timeout: 4000 })
  return u
}

const PERFIS: Record<string, { cred: string; rotas: string[] }> = {
  coord: { cred: 'mateus.silva:coord123', rotas: ['/', '/alunos', '/alunos/1', '/ocorrencias', '/ocorrencias/nova', '/ocorrencias/1', '/ocorrencias/1/editar', '/medidas', '/encarregados', '/reunioes', '/notificacoes', '/relatorios', '/conta'] },
  dir: { cred: 'direccao:dir123', rotas: ['/', '/alunos', '/alunos/1', '/ocorrencias', '/ocorrencias/1', '/medidas', '/relatorios', '/conta'] },
  admin: { cred: 'admin:admin123', rotas: ['/', '/alunos', '/alunos/2', '/encarregados', '/estrutura', '/catalogos', '/utilizadores', '/auditoria', '/conta'] },
}

describe('páginas por perfil', () => {
  for (const [nome, p] of Object.entries(PERFIS)) {
    it(`abre todas as rotas do perfil ${nome} sem erros`, async () => {
      await entrar(p.cred, '/')
      for (const r of p.rotas) {
        window.history.pushState({}, '', r)
        window.dispatchEvent(new PopStateEvent('popstate'))
        await waitFor(() => expect(document.getElementById('titulo-pagina')).not.toBeNull(), { timeout: 4000 })
        await waitFor(() => expect(screen.queryByText(/A carregar/)).toBeNull(), { timeout: 4000 })
        expect(screen.queryByText(/Sem permissão/), `rota ${r}`).toBeNull()
        expect(screen.queryByText(/Não foi possível|inesperado/), `rota ${r}`).toBeNull()
      }
      expect(erros).toEqual([])
    }, 60000)
  }
})

describe('fluxos', () => {
  it('rejeita credenciais erradas com mensagem clara', async () => {
    window.history.pushState({}, '', '/entrar')
    const u = userEvent.setup()
    render(<App />)
    await u.type(await screen.findByLabelText(/Utilizador/), 'admin')
    await u.type(screen.getByLabelText(/Palavra-passe/), 'errada')
    await u.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText(/incorrectos/)).toBeTruthy()
  })

  it('coordenador regista ocorrência com 2 alunos e uma medida', async () => {
    const u = await entrar('mateus.silva:coord123', '/')
    window.history.pushState({}, '', '/ocorrencias/nova')
    window.dispatchEvent(new PopStateEvent('popstate'))
    await screen.findByRole('heading', { name: 'Registar ocorrência' })
    await u.type(screen.getByLabelText(/^Local/), 'Pátio')
    const cat = screen.getByLabelText(/^Categoria/)
    await waitFor(() => expect(within(cat).getAllByRole('option').length).toBeGreaterThan(1))
    await u.selectOptions(cat, '1')
    await u.type(screen.getByLabelText(/Descrição detalhada/), 'Discussão no pátio entre dois alunos de turmas diferentes.')
    // sem alunos -> erro
    await u.click(screen.getByRole('button', { name: 'Guardar ocorrência' }))
    expect(await screen.findAllByText(/Associe pelo menos um aluno/)).toBeTruthy()
    for (const nome of ['Bruno', 'Fábio']) {
      await u.type(screen.getByLabelText('Adicionar aluno'), nome)
      const btn = await screen.findByRole('button', { name: new RegExp(`Adicionar ${nome}`) }, { timeout: 3000 })
      await u.click(btn)
    }
    await u.click(screen.getByRole('button', { name: 'Guardar ocorrência' }))
    await screen.findByText(/Alunos envolvidos e medidas/, {}, { timeout: 4000 })
    await u.click((await screen.findAllByRole('button', { name: 'Adicionar medida' }))[0])
    const dlg = await screen.findByRole('dialog')
    const tm = within(dlg).getByLabelText(/Tipo de medida/)
    await waitFor(() => expect(within(tm).getAllByRole('option').length).toBeGreaterThan(1))
    await u.selectOptions(tm, '1')
    await u.type(within(dlg).getByLabelText(/Descrição/), 'Advertência oral ao aluno.')
    await u.click(within(dlg).getByRole('button', { name: 'Guardar medida' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(await screen.findByText(/Advertência oral ao aluno/)).toBeTruthy()
    expect(erros).toEqual([])
  }, 60000)

  it('direcção não vê botões de escrita', async () => {
    await entrar('direccao:dir123', '/')
    window.history.pushState({}, '', '/ocorrencias/1')
    window.dispatchEvent(new PopStateEvent('popstate'))
    await screen.findByText(/Alunos envolvidos e medidas/)
    expect(screen.queryByRole('button', { name: 'Anular' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Adicionar medida' })).toBeNull()
  }, 30000)
})
