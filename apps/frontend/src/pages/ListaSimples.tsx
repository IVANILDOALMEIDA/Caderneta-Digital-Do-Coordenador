import { useState } from 'react'
import { ApiError } from '../lib/errors'
import { errorMessage } from '../lib/format'
import { useApi } from '../lib/hooks'
import { patch, post } from '../lib/http'
import { Alert, Button, Card, Chip, CheckField, EmptyState, ErrorBox, Loading, Modal, TableWrap, TextField } from '../ui/components'
import { useToast } from '../ui/Toast'

type Linha = { id: number; nome?: string; designacao?: string; activa?: boolean; activo?: boolean }

/** Lista de itens com um só nome (turnos, cursos, classes, categorias, tipos de medida). */
export default function ListaSimples({ path, campo, titulo, etiqueta, estado }: { path: string; campo: 'nome' | 'designacao'; titulo: string; etiqueta: string; estado?: 'activa' | 'activo' }) {
  const toast = useToast()
  const { data, loading, error, reload } = useApi<Linha[]>(path)
  const [dlg, setDlg] = useState<{ item?: Linha } | null>(null)
  const [valor, setValor] = useState('')
  const [activo, setActivo] = useState(true)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [a, setA] = useState(false)

  const abrir = (item?: Linha) => { setDlg({ item }); setValor(item?.[campo] ?? ''); setActivo(estado && item ? !!item[estado] : true); setErr(''); setMsg('') }
  async function gravar() {
    if (!valor.trim()) { setErr(`Preencha ${etiqueta}.`); setMsg('Há campos por corrigir.'); return }
    setA(true); setMsg(''); setErr('')
    try {
      const body: Record<string, unknown> = { [campo]: valor }
      if (estado && dlg?.item) body[estado] = activo
      if (dlg?.item) await patch(`${path}/${dlg.item.id}`, body)
      else await post(path, body)
      toast('Guardado.')
      setDlg(null)
      reload()
    } catch (e) {
      setMsg(errorMessage(e))
      if (e instanceof ApiError && e.fields[campo]) setErr(e.fields[campo])
    } finally { setA(false) }
  }

  return (
    <Card title={titulo} actions={<Button small onClick={() => abrir()}>Novo</Button>}>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading && !data && <Loading />}
      {data && (data.length === 0 ? <EmptyState>Ainda não há registos.</EmptyState> : (
        <TableWrap caption={titulo}>
          <thead><tr><th scope="col">Nome</th>{estado && <th scope="col">Estado</th>}<th scope="col"><span className="sr-only">Acções</span></th></tr></thead>
          <tbody>
            {data.map((x) => (
              <tr key={x.id}>
                <td>{x[campo]}</td>
                {estado && <td>{x[estado] ? <Chip tone="ok">Activo</Chip> : <Chip>Inactivo</Chip>}</td>}
                <td><Button small variant="secondary" onClick={() => abrir(x)} aria-label={`Editar ${x[campo]}`}>Editar</Button></td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      ))}
      {dlg && (
        <Modal title={dlg.item ? `Editar: ${dlg.item[campo]}` : `Novo registo: ${titulo.toLowerCase()}`} onClose={() => setDlg(null)}
          footer={<><Button variant="secondary" onClick={() => setDlg(null)}>Cancelar</Button><Button onClick={() => void gravar()} disabled={a}>{a ? 'A guardar…' : 'Guardar'}</Button></>}>
          {msg && <Alert kind="error">{msg}</Alert>}
          <TextField label="Nome" value={valor} onChange={setValor} error={err} required />
          {estado && dlg.item && <CheckField label="Activo" checked={activo} onChange={setActivo} hint="Um registo inactivo deixa de poder ser escolhido, mas o histórico é mantido." />}
        </Modal>
      )}
    </Card>
  )
}
