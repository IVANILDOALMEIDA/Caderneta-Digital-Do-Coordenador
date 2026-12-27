import { CONFIG } from '../config'
import { saudacao } from './format'

/** Monta o link do WhatsApp (wa.me). Aceita números locais de 9 dígitos ou com indicativo. */
export function whatsappUrl(telefone: string, mensagem?: string): string {
  let n = telefone.replace(/\D/g, '')
  if (n.startsWith('00')) n = n.slice(2)
  else if (n.length === 9) n = CONFIG.indicativoPais + n
  return `https://wa.me/${n}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''}`
}

/** Mensagem inicial (editável pelo coordenador antes de enviar). */
export function mensagemEncarregado(nomeEncarregado: string, nomeAluno: string | undefined, coordenador: string): string {
  const aluno = nomeAluno ? `, a respeito do(a) aluno(a) ${nomeAluno}` : ''
  return `${saudacao()}, ${nomeEncarregado}. Fala ${coordenador}, coordenador(a) de turno do ${CONFIG.escolaNome}${aluno}. Podemos conversar?`
}
