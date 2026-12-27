import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ApiError } from '../lib/errors'
import { errorMessage } from '../lib/format'
import { useApi, useDebounced, usePageTitle } from '../lib/hooks'
import { patch, post } from '../lib/http'
import type { Encarregado, Pagina } from '../types'
import { Alert, Button, Card, EmptyState, ErrorBox, Loading, Modal, PageHeader, Pagination, TableWrap, TextField } from '../ui/components'
import { useToast } from '../ui/Toast'

type Linha = Encarregado & { alunos: { id: number; nomeCompleto: string; parentesco: string }[] }

function EncModal({ enc, onClose, onSaved }: { enc?: Encarregado; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const [f, setF] = useState({ nomeCompleto: enc?.nomeCompleto ?? '', telefone: enc?.telefone ?? '' })
  const [erros, setErros] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)
  async function gravar() {
    const e: Record<string, string> = {}
    if (!f.nomeCompleto.trim()) e.nomeCompleto = 'Preencha o nome completo.'
    if (!f.telefone.trim()) e.telefone = 'Preencha o telefone.'
    setErros(e)
    if (Object.keys(e).length) { setMsg('Há campos por corrigir.'); return }
    setA(true); setMsg('')
    try {
      if (enc) await patch(`/encarregados/${enc.id}`, f)
      else await post('/encarregados', f)
      toast(enc ? 'Encarregado actualizado.' : 'Encarregado registado. Associe-o a um aluno na ficha do aluno.')
      onSaved()
    } catch (err) {
      setMsg(errorMessage(err))
      if (err instanceof ApiError) setErros(err.fields)
    } finally { setA(false) }
  }
  return (
    <Modal title={enc ? 'Editar encarregado' : 'Novo encarregado'} onClose={onClose}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={() => void gravar()} disabled={a}>{a ? 'A guardar…' : 'Guardar'}</Button></>}>
      {msg && <Alert kind="error">{msg}</Alert>}
      <TextField label="Nome completo" value={f.nomeCompleto} onChange={(v) => setF((x) => ({ ...x, nomeCompleto: v }))} error={erros.nomeCompleto} required />
      <TextField label="Telefone" type="tel" value={f.telefone} onChange={(v) => setF((x) => ({ ...x, telefone: v }))} error={erros.telefone} required />
    </Modal>
  )
}

export default function Encarregados() {
  usePageTitle('Encarregados')
  const [sp, setSp] = useSearchParams()
  const page = Number(sp.get('page') ?? 1) || 1
  const [q, setQ] = useState('')
  const dq = useDebounced(q.trim(), 300)
  const [dlg, setDlg] = useState<{ enc?: Encarregado } | null>(null)
  const { data, loading, error, reload } = useApi<Pagina<Linha>>('/encarregados', { q: dq, page, pageSize: 10 })
  const irParaPagina = (p: number) => { const n = new URLSearchParams(sp); n.set('page', String(p)); setSp(n) }
  useEffect(() => { if (page !== 1) irParaPagina(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq])
  return (
    <div className="page">
      <PageHeader title="Encarregados de educação" subtitle="Um encarregado pode estar associado a mais do que um aluno. A associação faz-se na ficha do aluno."
        actions={<Button onClick={() => setDlg({})}>Novo encarregado</Button>} />
      <section className="card" aria-label="Pesquisa"><TextField label="Pesquisar" type="search" value={q} onChange={setQ} placeholder="Nome ou telefone" /></section>
      <Card className="mt">
        <div aria-live="polite">
          {error && <ErrorBox message={error} onRetry={reload} />}
          {loading && !data && <Loading />}
          {data && (data.items.length === 0 ? <EmptyState>Nenhum encarregado encontrado.</EmptyState> : (
            <>
              <TableWrap caption="Lista de encarregados">
                <thead><tr><th scope="col">Nome</th><th scope="col">Telefone</th><th scope="col">Alunos</th><th scope="col"><span className="sr-only">Acções</span></th></tr></thead>
                <tbody>
                  {data.items.map((e) => (
                    <tr key={e.id}>
                      <td>{e.nomeCompleto}</td>
                      <td><a href={`tel:${e.telefone}`}>{e.telefone}</a></td>
                      <td>{e.alunos.length === 0 ? <span className="muted">Sem alunos associados</span> : e.alunos.map((a, i) => <span key={a.id}>{i > 0 && ', '}<Link to={`/alunos/${a.id}`}>{a.nomeCompleto}</Link> ({a.parentesco})</span>)}</td>
                      <td><Button small variant="secondary" onClick={() => setDlg({ enc: e })} aria-label={`Editar ${e.nomeCompleto}`}>Editar</Button></td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
              <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={irParaPagina} />
            </>
          ))}
        </div>
      </Card>
      {dlg && <EncModal enc={dlg.enc} onClose={() => setDlg(null)} onSaved={() => { setDlg(null); reload() }} />}
    </div>
  )
}
