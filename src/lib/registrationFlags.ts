const FLAG_LABELS: Record<string, string> = {
  cadastro_incompleto: 'O cadastro ainda está incompleto.',
  nome_incompleto: 'Informe o nome completo.',
  cpf_invalido: 'O CPF informado não é válido.',
  menor_de_idade: 'É preciso ter 18 anos ou mais.',
  telefone_invalido: 'Informe um telefone brasileiro válido.',
  endereco_incompleto: 'Complete o endereço com CEP, rua, número, bairro, cidade e UF.',
  email_descartavel: 'Use um e-mail permanente, não temporário.',
  consentimentos_pendentes: 'Aceite os termos, a privacidade e a declaração de veracidade.',
  documentos_pendentes: 'Envie a foto do documento e a selfie.',
  telefone_duplicado: 'Este telefone já está em outro cadastro e precisa de revisão.',
  endereco_anfitriao_incompleto: 'Complete o endereço onde o pet será recebido.',
  emergencia_incompleta: 'Informe um contato de emergência válido.',
  regras_incompletas: 'Descreva as regras da casa.',
  declaracao_anfitriao_pendente: 'Confirme a declaração de responsabilidade do anfitrião.',
  pix_incompleto: 'Informe uma chave Pix válida.',
  comprovante_pendente: 'Envie o comprovante de endereço.',
  crmv_invalido: 'Informe um CRMV válido e a UF do registro.',
  clinica_incompleta: 'Informe o nome da clínica ou consultório.',
  whatsapp_invalido: 'Informe um WhatsApp brasileiro válido ou deixe o campo em branco.',
  especies_pendentes: 'Escolha ao menos um tipo de pet atendido.',
  bio_incompleta: 'Descreva o atendimento com pelo menos 20 caracteres.',
  crmv_documento_pendente: 'Envie a foto ou o PDF da carteira do CRMV.',
  identidade_profissional_alterada: 'Os dados profissionais foram alterados e precisam de nova conferência.',
  crmv_duplicado: 'Este CRMV já está em outro cadastro.',
  identidade_nao_validada: 'O cadastro de identidade precisa estar aprovado.',
  portes_pendentes: 'Escolha ao menos um porte de cão atendido.',
  cadastro_recusado_anteriormente: 'O cadastro foi recusado antes e precisa de nova conferência.',
  disponibilidade_pendente: 'Informe se atende em dias úteis, fins de semana ou nos dois.',
}

export function describeRegistrationFlags(flags: string[]) {
  return flags.map((flag) => FLAG_LABELS[flag] ?? flag)
}

export function registrationError(error: { code?: string; message: string; details?: string | null }) {
  const flags =
    error.code === 'P0001' && error.details ? describeRegistrationFlags(error.details.split(',')) : []
  return new Error(flags.length ? flags.join(' ') : error.message)
}
