import { useState } from 'react'
import { usePageTitle } from '../lib/hooks'
import { PageHeader, Tabs } from '../ui/components'
import ListaSimples from './ListaSimples'

export default function Catalogos() {
  usePageTitle('Catálogos')
  const [aba, setAba] = useState('categorias')
  return (
    <div className="page">
      <PageHeader title="Catálogos" subtitle="Categorias de ocorrência e tipos de medida. Nada é apagado: os registos inactivos deixam apenas de poder ser escolhidos." />
      <Tabs label="Catálogos" active={aba} onChange={setAba} tabs={[{ id: 'categorias', label: 'Categorias de ocorrência' }, { id: 'tipos', label: 'Tipos de medida' }]} />
      {aba === 'categorias' && <ListaSimples path="/categorias" campo="nome" titulo="Categorias de ocorrência" etiqueta="o nome da categoria" estado="activa" />}
      {aba === 'tipos' && <ListaSimples path="/tipos-medida" campo="nome" titulo="Tipos de medida" etiqueta="o nome do tipo de medida" estado="activo" />}
    </div>
  )
}
