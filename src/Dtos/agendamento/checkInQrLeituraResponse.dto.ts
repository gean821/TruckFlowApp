export default interface CheckInQrLeituraResponse {
    agendamentoId: string;
    status: string;
    codigoCurto: string;
    lidoPor: string;
    motoristaNome?: string;
    motoristaTelefone?: string;
    placaVeiculo?: string;
    tipoVeiculo?: string;
    fornecedorNome?: string;
    produto?: string;
    notaFiscalNumero?: number;
    pesoCarga?: number;
    localDescarga?: string;
    unidadeEntrega?: string;
    dataInicio: string;
    dataFim: string;
    situacaoChegada: string;
    minutosAteInicio: number;
}
