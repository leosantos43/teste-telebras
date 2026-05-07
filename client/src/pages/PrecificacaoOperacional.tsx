import React, { useState, useMemo, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from "recharts";
import { Trash2, Download, Save, Plus, Info } from "lucide-react";
import { toast } from "sonner";

// ============ TYPES ============
interface Medida {
  id: string;
  descricao: string;
  largura: number;
  altura: number;
  quantidade: number;
}

interface Funcionario {
  id: string;
  nome: string;
  salario: number;
  beneficios: number;
  encargos: number;
  quantidade: number;
}

interface CustoFixo {
  id: string;
  descricao: string;
  valorMensal: number;
}

interface CalculoState {
  medidas: Medida[];
  funcionarios: Funcionario[];
  custosFixos: CustoFixo[];
  tempoM2: number;
  tempoMetroLinear: number;
  precoM2Venda: number;
  precoFardo: number;
  m2Fardo: number;
  margemPerdaRede: number;
  precoCorda: number;
  precoGanchoPacote: number;
  qtdGanchosPacote: number;
  distanciaGanchos: number;
  precoBuchaPacote: number;
  qtdBuchasPacote: number;
  distanciaBuchas: number;
  combustivel: number;
  manutencao: number;
  depreciacao: number;
  pedagios: number;
  estacionamentos: number;
  zonaAzul: number;
  percentualComissao: number;
  percentualTrafegoPago: number;
  numeroParcelas: number;
  taxaParcela: number;
  investimentoMarketing: number;
  custoPorCPA: number;
  taxaConversao: number;
  qtdLeads: number;
  qtdVendas: number;
  ticketMedio: number;
  numeroServicosNoMes: number;
  impostoPercentual: number;
  custoTerceirizados: number;
}

interface CalculoSalvo {
  id: string;
  nome: string;
  data: string;
  valores: CalculoState;
  resultados: ResultadosCalculo;
}

interface ResultadosCalculo {
  areaTotalM2: number;
  perimetroTotalM: number;
  precoVendaTotal: number;
  custoMOPorM2: number;
  custoMOTotal: number;
  tempoTotalHoras: number;
  custoRedePorM2: number;
  custoCordaPorM2: number;
  custoGanchoPorM2: number;
  custoBuchaPorM2: number;
  custoLogisticaPorM2: number;
  custoDeslocamentoPorM2: number;
  custoTotalPorM2: number;
  custoTotalFinal: number;
  margem: number;
  custoRedeTotal: number;
  custoCordaTotal: number;
  custoGanhoTotal: number;
  custoBuchaTotal: number;
  custoLogisticaTotal: number;
  custoDeslocamentoTotal: number;
  comissao: number;
  trafegoPago: number;
  taxaMaquininha: number;
  custoVariavelTotal: number;
  impostoTotal: number;
  custoTerceirizadosTotal: number;
  custoOperacionalTotal: number;
  lucroBruto: number;
  custoFixoMensalTotal: number;
  qtdVendasMarketing: number;
  numeroServicosMes: number;
  faturamentoMarketingProjetado: number;
  cac: number;
  lucroMensalBruto: number;
  lucroMensalLiquido: number;
  margemMensalLiquida: number;
  custoFixoRateadoPorServico: number;
  custoTotalComRateio: number;
  pontoEquilibrioServicos: number;
  faturamentoEquilibrio: number;
  qtdGanchosNecessarios: number;
  qtdBuchasNecessarias: number;
  metrosCordaNecessarios: number;
}

const DEFAULT_MEDIDA: Medida = {
  id: Date.now().toString(),
  descricao: "",
  largura: 0,
  altura: 0,
  quantidade: 1,
};

const DEFAULT_FUNCIONARIO: Funcionario = {
  id: Date.now().toString(),
  nome: "",
  salario: 0,
  beneficios: 0,
  encargos: 0,
  quantidade: 1,
};

const DEFAULT_VALUES: CalculoState = {
  medidas: [],
  funcionarios: [],
  custosFixos: [],
  tempoM2: 0.04,
  tempoMetroLinear: 0.01,
  precoM2Venda: 100,
  precoFardo: 1350,
  m2Fardo: 245,
  margemPerdaRede: 20,
  precoCorda: 0.37,
  precoGanchoPacote: 23,
  qtdGanchosPacote: 100,
  distanciaGanchos: 0.30,
  precoBuchaPacote: 60,
  qtdBuchasPacote: 1000,
  distanciaBuchas: 0.30,
  combustivel: 50,
  manutencao: 30,
  depreciacao: 20,
  pedagios: 0,
  estacionamentos: 0,
  zonaAzul: 0,
  percentualComissao: 5,
  percentualTrafegoPago: 20,
  numeroParcelas: 1,
  taxaParcela: 2.99,
  investimentoMarketing: 2000,
  custoPorCPA: 40,
  taxaConversao: 10,
  qtdLeads: 50,
  qtdVendas: 5,
  ticketMedio: 1500,
  numeroServicosNoMes: 10,
  impostoPercentual: 6,
  custoTerceirizados: 0,
};

const CORES_TELABRAAS = {
  bordeaux: "#7b1b38",
  verde: "#10b981",
  amarelo: "#f59e0b",
  vermelho: "#ef4444",
  cinza: "#f5f5f5",
  branco: "#ffffff",
};

const CORES_GRAFICO = [
  "#7b1b38", // Bordeaux - Mão de Obra
  "#10b981", // Verde - Rede
  "#f59e0b", // Amarelo - Corda
  "#ef4444", // Vermelho - Gancho
  "#3b82f6", // Azul - Logística
  "#8b5cf6", // Roxo - Operacional
  "#ec4899", // Rosa - Comissão
  "#06b6d4", // Ciano - Taxa Maquininha
];

const HORAS_TRABALHADAS_MES = 220;

const safeNumber = (value: number) => (Number.isFinite(value) ? value : 0);
const safeDivide = (numerador: number, denominador: number) => denominador > 0 ? safeNumber(numerador / denominador) : 0;
const money = (value: number) => safeNumber(value).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function PrecificacaoOperacional() {
  const [valores, setValores] = useState<CalculoState>(DEFAULT_VALUES);
  const [historico, setHistorico] = useState<CalculoSalvo[]>(() => {
    const saved = localStorage.getItem("calculosTelabraas");
    return saved ? JSON.parse(saved) : [];
  });
  const [dialogAberto, setDialogAberto] = useState(false);
  const [nomeCalculo, setNomeCalculo] = useState("");

  // ============ CÁLCULOS ============
  const resultados = useMemo(() => {
    // Cálculos de Medidas
    const areaTotalM2 = valores.medidas.reduce((sum, m) => sum + m.largura * m.altura * m.quantidade, 0);
    const perimetroTotalM = valores.medidas.reduce((sum, m) => sum + (m.largura + m.altura) * 2 * m.quantidade, 0);

    // Preço Total de Venda
    const precoVendaTotal = areaTotalM2 * valores.precoM2Venda;

    // Cálculos de Mão de Obra
    const tempoTotalHoras = areaTotalM2 * valores.tempoM2 + perimetroTotalM * valores.tempoMetroLinear;
    
    // Soma do custo/hora de todos os funcionários
    const somaCustoHora = valores.funcionarios.reduce((sum, f) => {
      const custoTotal = (f.salario + f.beneficios) * (1 + f.encargos / 100) * f.quantidade;
      const custoHora = custoTotal / HORAS_TRABALHADAS_MES;
      return sum + custoHora;
    }, 0);

    const custoMOTotal = somaCustoHora * tempoTotalHoras;
    const custoMOPorM2 = areaTotalM2 > 0 ? custoMOTotal / areaTotalM2 : 0;

    // Custos de Rede
    const custoRedePorM2 = valores.m2Fardo > 0 ? (valores.precoFardo / valores.m2Fardo) * (1 + valores.margemPerdaRede / 100) : 0;
    const custoRedeTotal = custoRedePorM2 * areaTotalM2;

    // Custos de Corda
    const metrosCordaNecessarios = perimetroTotalM * (1 + valores.margemPerdaRede / 100);
    const custoCordaTotal = valores.precoCorda * metrosCordaNecessarios;
    const custoCordaPorM2 = areaTotalM2 > 0 ? custoCordaTotal / areaTotalM2 : 0;

    // Custos de Gancho
    const qtdGanchosNecessarios = valores.distanciaGanchos > 0 ? Math.ceil(perimetroTotalM / valores.distanciaGanchos) : 0;
    const precoUnitarioGancho = valores.qtdGanchosPacote > 0 ? valores.precoGanchoPacote / valores.qtdGanchosPacote : 0;
    const custoGanhoTotal = qtdGanchosNecessarios * precoUnitarioGancho;
    const custoGanchoPorM2 = areaTotalM2 > 0 ? custoGanhoTotal / areaTotalM2 : 0;

    // Custos de Bucha
    const qtdBuchasNecessarias = valores.distanciaBuchas > 0 ? Math.ceil(perimetroTotalM / valores.distanciaBuchas) : 0;
    const precoUnitarioBucha = valores.qtdBuchasPacote > 0 ? valores.precoBuchaPacote / valores.qtdBuchasPacote : 0;
    const custoBuchaTotal = qtdBuchasNecessarias * precoUnitarioBucha;
    const custoBuchaPorM2 = areaTotalM2 > 0 ? custoBuchaTotal / areaTotalM2 : 0;

    // Custos Fixos
    const custoLogisticaTotal = valores.combustivel + valores.manutencao + valores.depreciacao;
    const custoLogisticaPorM2 = areaTotalM2 > 0 ? custoLogisticaTotal / areaTotalM2 : 0;

    const custoDeslocamentoTotal = valores.pedagios + valores.estacionamentos + valores.zonaAzul;
    const custoDeslocamentoPorM2 = areaTotalM2 > 0 ? custoDeslocamentoTotal / areaTotalM2 : 0;

    // Custos de Serviço
    const custoTotalServico = custoMOTotal + custoRedeTotal + custoCordaTotal + custoGanhoTotal + custoBuchaTotal + custoLogisticaTotal + custoDeslocamentoTotal;

    // Custos Variáveis e Operacionais
    const comissao = (valores.percentualComissao / 100) * precoVendaTotal;
    const trafegoPago = (valores.percentualTrafegoPago / 100) * precoVendaTotal;
    const taxaMaquininha = (valores.taxaParcela / 100) * precoVendaTotal * valores.numeroParcelas;
    const impostoTotal = (valores.impostoPercentual / 100) * precoVendaTotal;
    const custoTerceirizadosTotal = valores.custoTerceirizados;
    const custoVariavelTotal = comissao + trafegoPago + taxaMaquininha + impostoTotal + custoTerceirizadosTotal;

    const custoOperacionalTotal = custoTotalServico + custoVariavelTotal;
    const custoTotalFinal = custoOperacionalTotal;
    const lucroBruto = precoVendaTotal - custoTotalFinal;
    const margem = safeDivide(lucroBruto, precoVendaTotal) * 100;

    const custoFixoMensalTotal = valores.custosFixos.reduce((sum, c) => sum + c.valorMensal, 0);
    const qtdVendasMarketing = valores.custoPorCPA > 0 ? Math.floor((valores.investimentoMarketing / valores.custoPorCPA) * (valores.taxaConversao / 100)) : 0;
    const numeroServicosMes = Math.max(0, valores.numeroServicosNoMes);
    const faturamentoMarketingProjetado = qtdVendasMarketing * valores.ticketMedio;
    const cac = qtdVendasMarketing > 0 ? valores.investimentoMarketing / qtdVendasMarketing : 0;
    const lucroMensalBruto = lucroBruto * numeroServicosMes;
    const lucroMensalLiquido = lucroMensalBruto - custoFixoMensalTotal;
    const margemMensalLiquida = safeDivide(lucroMensalLiquido, precoVendaTotal * numeroServicosMes) * 100;
    const custoFixoRateadoPorServico = numeroServicosMes > 0 ? custoFixoMensalTotal / numeroServicosMes : 0;
    const custoTotalComRateio = custoTotalFinal + custoFixoRateadoPorServico;
    const pontoEquilibrioServicos = lucroBruto > 0 ? Math.ceil(custoFixoMensalTotal / lucroBruto) : 0;
    const faturamentoEquilibrio = pontoEquilibrioServicos * precoVendaTotal;

    const custoTotalPorM2 = areaTotalM2 > 0 ? custoTotalFinal / areaTotalM2 : 0;

    return {
      areaTotalM2,
      perimetroTotalM,
      precoVendaTotal,
      custoMOPorM2,
      custoMOTotal,
      tempoTotalHoras,
      custoRedePorM2,
      custoCordaPorM2,
      custoGanchoPorM2,
      custoBuchaPorM2,
      custoLogisticaPorM2,
      custoDeslocamentoPorM2,
      custoTotalPorM2,
      custoTotalFinal,
      margem,
      custoRedeTotal,
      custoCordaTotal,
      custoGanhoTotal,
      custoBuchaTotal,
      custoLogisticaTotal,
      custoDeslocamentoTotal,
      comissao,
      trafegoPago,
      taxaMaquininha,
      custoVariavelTotal,
      impostoTotal,
      custoTerceirizadosTotal,
      custoOperacionalTotal,
      lucroBruto,
      custoFixoMensalTotal,
      qtdVendasMarketing,
      numeroServicosMes,
      faturamentoMarketingProjetado,
      cac,
      lucroMensalBruto,
      lucroMensalLiquido,
      margemMensalLiquida,
      custoFixoRateadoPorServico,
      custoTotalComRateio,
      pontoEquilibrioServicos,
      faturamentoEquilibrio,
      qtdGanchosNecessarios,
      qtdBuchasNecessarias,
      metrosCordaNecessarios,
    };
  }, [valores]);

  // ============ HANDLERS ============
  const adicionarMedida = useCallback(() => {
    setValores((prev) => ({
      ...prev,
      medidas: [...prev.medidas, { ...DEFAULT_MEDIDA, id: Date.now().toString() }],
    }));
  }, []);

  const atualizarMedida = useCallback((id: string, field: keyof Medida, value: any) => {
    setValores((prev) => ({
      ...prev,
      medidas: prev.medidas.map((m) => (m.id === id ? { ...m, [field]: value } : m)),
    }));
  }, []);

  const deletarMedida = useCallback((id: string) => {
    setValores((prev) => ({
      ...prev,
      medidas: prev.medidas.filter((m) => m.id !== id),
    }));
  }, []);

  const adicionarFuncionario = useCallback(() => {
    setValores((prev) => ({
      ...prev,
      funcionarios: [...prev.funcionarios, { ...DEFAULT_FUNCIONARIO, id: Date.now().toString() }],
    }));
  }, []);

  const atualizarFuncionario = useCallback((id: string, field: keyof Funcionario, value: any) => {
    setValores((prev) => ({
      ...prev,
      funcionarios: prev.funcionarios.map((f) => (f.id === id ? { ...f, [field]: value } : f)),
    }));
  }, []);

  const deletarFuncionario = useCallback((id: string) => {
    setValores((prev) => ({
      ...prev,
      funcionarios: prev.funcionarios.filter((f) => f.id !== id),
    }));
  }, []);

  const adicionarCustoFixo = useCallback(() => {
    setValores((prev) => ({
      ...prev,
      custosFixos: [...prev.custosFixos, { id: Date.now().toString(), descricao: "", valorMensal: 0 }],
    }));
  }, []);

  const atualizarCustoFixo = useCallback((id: string, field: keyof CustoFixo, value: any) => {
    setValores((prev) => ({
      ...prev,
      custosFixos: prev.custosFixos.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
    }));
  }, []);

  const deletarCustoFixo = useCallback((id: string) => {
    setValores((prev) => ({
      ...prev,
      custosFixos: prev.custosFixos.filter((c) => c.id !== id),
    }));
  }, []);

  const handleInputChange = useCallback((field: keyof CalculoState, value: any) => {
    setValores((prev) => ({ ...prev, [field]: value }));
  }, []);

  const salvarCalculo = useCallback(() => {
    if (!nomeCalculo.trim()) {
      toast.error("Digite um nome para o cálculo");
      return;
    }

    const novoCalculo: CalculoSalvo = {
      id: Date.now().toString(),
      nome: nomeCalculo,
      data: new Date().toLocaleString("pt-BR"),
      valores,
      resultados,
    };

    const novoHistorico = [...historico, novoCalculo];
    setHistorico(novoHistorico);
    localStorage.setItem("calculosTelabraas", JSON.stringify(novoHistorico));
    setNomeCalculo("");
    setDialogAberto(false);
    toast.success("Cálculo salvo com sucesso!");
  }, [nomeCalculo, valores, resultados, historico]);

  const carregarCalculo = useCallback((calculo: CalculoSalvo) => {
    setValores(calculo.valores);
    toast.success(`Cálculo "${calculo.nome}" carregado!`);
  }, []);

  const deletarCalculo = useCallback((id: string) => {
    const novoHistorico = historico.filter((c) => c.id !== id);
    setHistorico(novoHistorico);
    localStorage.setItem("calculosTelabraas", JSON.stringify(novoHistorico));
    toast.success("Cálculo deletado!");
  }, [historico]);

  const exportarRelatorio = useCallback(() => {
    const texto = `
RELATÓRIO DE PRECIFICAÇÃO OPERACIONAL TELABRÁS
Data: ${new Date().toLocaleString("pt-BR")}

═══════════════════════════════════════════════════════════════
BASE DO CÁLCULO - MEDIDAS
═══════════════════════════════════════════════════════════════
${valores.medidas.map((m) => `${m.descricao}: ${m.largura}m × ${m.altura}m × ${m.quantidade} = ${(m.largura * m.altura * m.quantidade).toFixed(2)} m²`).join("\n")}

Área Total: ${resultados.areaTotalM2.toFixed(2)} m²
Perímetro Total: ${resultados.perimetroTotalM.toFixed(2)} m
Preço por m²: R$ ${valores.precoM2Venda.toFixed(2)}
Preço Total de Venda: R$ ${resultados.precoVendaTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}

═══════════════════════════════════════════════════════════════
EQUIPE DE TRABALHO
═══════════════════════════════════════════════════════════════
${valores.funcionarios.map((f) => {
  const custoFuncionario = (f.salario + f.beneficios) * (1 + f.encargos / 100) * f.quantidade;
  const custoHora = custoFuncionario / HORAS_TRABALHADAS_MES;
  return `${f.nome}: R$ ${custoFuncionario.toFixed(2)} (R$ ${custoHora.toFixed(2)}/h)`;
}).join("\n")}

Tempo Total: ${resultados.tempoTotalHoras.toFixed(2)} horas
Custo Total Mão de Obra: R$ ${resultados.custoMOTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}

═══════════════════════════════════════════════════════════════
CUSTOS POR m²
═══════════════════════════════════════════════════════════════
Mão de Obra: R$ ${resultados.custoMOPorM2.toFixed(2)}
Rede de Proteção: R$ ${resultados.custoRedePorM2.toFixed(2)}
Corda: R$ ${resultados.custoCordaPorM2.toFixed(2)}
Gancho: R$ ${resultados.custoGanchoPorM2.toFixed(2)}
Logística: R$ ${resultados.custoLogisticaPorM2.toFixed(2)}
Deslocamento: R$ ${resultados.custoDeslocamentoPorM2.toFixed(2)}
────────────────────────────────────────────────────────────────
TOTAL POR m²: R$ ${resultados.custoTotalPorM2.toFixed(2)}

═══════════════════════════════════════════════════════════════
RESUMO TOTAL
═══════════════════════════════════════════════════════════════
Custo Mão de Obra: R$ ${resultados.custoMOTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
Custo Rede: R$ ${resultados.custoRedeTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
Custo Corda: R$ ${resultados.custoCordaTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
Custo Gancho: R$ ${resultados.custoGanhoTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
Custo Logística: R$ ${resultados.custoLogisticaTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
Custo Deslocamento: R$ ${resultados.custoDeslocamentoTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
Comissão (${valores.percentualComissao}%): R$ ${resultados.comissao.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
Tráfego Pago (${valores.percentualTrafegoPago}%): R$ ${resultados.trafegoPago.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
Taxa Maquininha: R$ ${resultados.taxaMaquininha.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
────────────────────────────────────────────────────────────────
CUSTO TOTAL FINAL: R$ ${resultados.custoTotalFinal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}

═══════════════════════════════════════════════════════════════
RESULTADO FINAL
═══════════════════════════════════════════════════════════════
Margem de Lucro: ${resultados.margem.toFixed(2)}%
Status: ${resultados.margem >= 20 ? "✓ Excelente" : resultados.margem >= 15 ? "⚠ Atenção" : "✗ Crítico"}
    `;

    const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `relatorio_telabraas_${Date.now()}.txt`;
    link.click();
    toast.success("Relatório exportado!");
  }, [valores, resultados]);

  const exportarJSON = useCallback(() => {
    const dados = { valores, resultados };
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `dados_telabraas_${Date.now()}.json`;
    link.click();
    toast.success("JSON exportado!");
  }, [valores, resultados]);

  const limpar = useCallback(() => {
    setValores(DEFAULT_VALUES);
    toast.success("Campos limpos!");
  }, []);

  const dadosGrafico = useMemo(() => {
    return [
      { name: "Mão de Obra", value: resultados.custoMOTotal },
      { name: "Rede", value: resultados.custoRedeTotal },
      { name: "Corda", value: resultados.custoCordaTotal },
      { name: "Gancho", value: resultados.custoGanhoTotal },
      { name: "Logística", value: resultados.custoLogisticaTotal },
      { name: "Deslocamento", value: resultados.custoDeslocamentoTotal },
      { name: "Comissão", value: resultados.comissao },
      { name: "Taxa Maquininha", value: resultados.taxaMaquininha },
    ];
  }, [resultados]);

  const getCorMargem = (margem: number) => {
    if (margem >= 20) return CORES_TELABRAAS.verde;
    if (margem >= 15) return CORES_TELABRAAS.amarelo;
    return CORES_TELABRAAS.vermelho;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2" style={{ color: CORES_TELABRAAS.bordeaux }}>
            Calculadora de Precificação Telabrás
          </h1>
          <p className="text-lg text-slate-600">Cálculo operacional baseado em m² do serviço</p>
        </div>

        {/* Grid Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Painel Esquerdo - Inputs */}
          <div className="lg:col-span-2 space-y-6">
            {/* ============ BASE DE CÁLCULO - MEDIDAS ============ */}
            <Card className="border-2" style={{ borderColor: CORES_TELABRAAS.bordeaux }}>
              <CardHeader style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                <CardTitle className="text-white">Calculadora de Medidas — Redes de Proteção</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                {/* Tabela de Medidas */}
                <div className="overflow-x-auto mb-4">
                  <table className="w-full text-sm">
                    <thead>
                      <tr style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                        <th className="text-white px-3 py-2 text-left font-semibold">Descrição</th>
                        <th className="text-white px-3 py-2 text-center font-semibold">Largura (m)</th>
                        <th className="text-white px-3 py-2 text-center font-semibold">Altura (m)</th>
                        <th className="text-white px-3 py-2 text-center font-semibold">Qtd</th>
                        <th className="text-white px-3 py-2 text-center font-semibold">Área (m²)</th>
                        <th className="text-white px-3 py-2 text-center font-semibold">Perímetro (m)</th>
                        <th className="text-white px-3 py-2 text-center font-semibold"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {valores.medidas.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-3 py-4 text-center text-slate-500">
                            Nenhuma medida adicionada. Clique em "Adicionar linha" para começar.
                          </td>
                        </tr>
                      ) : (
                        valores.medidas.map((medida) => {
                          const area = medida.largura * medida.altura * medida.quantidade;
                          const perimetro = (medida.largura + medida.altura) * 2 * medida.quantidade;
                          return (
                            <tr key={medida.id} className="border-b hover:bg-slate-50">
                            <td className="px-3 py-2">
                              <Input
                                type="text"
                                value={medida.descricao}
                                onChange={(e) => atualizarMedida(medida.id, "descricao", e.target.value)}
                                placeholder="Ex: Sacada sala"
                                className="w-full"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="number"
                                value={medida.largura}
                                onChange={(e) => atualizarMedida(medida.id, "largura", parseFloat(e.target.value) || 0)}
                                className="w-full text-center"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="number"
                                value={medida.altura}
                                onChange={(e) => atualizarMedida(medida.id, "altura", parseFloat(e.target.value) || 0)}
                                className="w-full text-center"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="number"
                                value={medida.quantidade}
                                onChange={(e) => atualizarMedida(medida.id, "quantidade", parseFloat(e.target.value) || 1)}
                                className="w-full text-center"
                              />
                            </td>
                            <td className="px-3 py-2 text-center font-semibold">{area.toFixed(2)} m²</td>
                            <td className="px-3 py-2 text-center font-semibold">{perimetro.toFixed(2)} m</td>
                            <td className="px-3 py-2 text-center">
                              <button
                                onClick={() => deletarMedida(medida.id)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Botão Adicionar Linha */}
                <Button
                  onClick={adicionarMedida}
                  variant="outline"
                  className="mb-4"
                  style={{ borderColor: CORES_TELABRAAS.bordeaux, color: CORES_TELABRAAS.bordeaux }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar linha
                </Button>

                {/* Resumo de Medidas */}
                <div className="p-4 rounded-lg" style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-white text-sm">Área Total</p>
                      <p className="text-white text-2xl font-bold">{resultados.areaTotalM2.toFixed(2)} m²</p>
                    </div>
                    <div>
                      <p className="text-white text-sm">Perímetro Total</p>
                      <p className="text-white text-2xl font-bold">{resultados.perimetroTotalM.toFixed(2)} m</p>
                    </div>
                  </div>
                </div>

                {/* Preço Total de Venda */}
                <div className="mt-4 p-4 rounded-lg" style={{ backgroundColor: CORES_TELABRAAS.cinza }}>
                  <p className="text-sm text-slate-600">Preço por m²</p>
                  <div className="flex gap-2 items-end">
                    <div className="flex-1">
                      <Input
                        type="number"
                        value={valores.precoM2Venda}
                        onChange={(e) => handleInputChange("precoM2Venda", parseFloat(e.target.value) || 0)}
                        className="mt-2"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-600">Preço Total de Venda</p>
                      <p className="text-2xl font-bold" style={{ color: CORES_TELABRAAS.verde }}>
                        R$ {resultados.precoVendaTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* ============ EQUIPE DE TRABALHO ============ */}
            <Card className="border-2" style={{ borderColor: CORES_TELABRAAS.bordeaux }}>
              <CardHeader style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                <CardTitle className="text-white flex items-center gap-2">
                  👷 Equipe de Trabalho
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                {/* Tabela de Funcionários */}
                <div className="overflow-x-auto mb-4">
                  <table className="w-full text-sm">
                    <thead>
                      <tr style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                        <th className="text-white px-3 py-2 text-left font-semibold">Nome/Cargo</th>
                        <th className="text-white px-3 py-2 text-center font-semibold">Salário (R$)</th>
                        <th className="text-white px-3 py-2 text-center font-semibold">Benefícios (R$)</th>
                        <th className="text-white px-3 py-2 text-center font-semibold">Encargos (%)</th>
                        <th className="text-white px-3 py-2 text-center font-semibold">Qtd</th>
                        <th className="text-white px-3 py-2 text-center font-semibold">Custo Total</th>
                        <th className="text-white px-3 py-2 text-center font-semibold">Custo/hora</th>
                        <th className="text-white px-3 py-2 text-center font-semibold"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {valores.funcionarios.map((func) => {
                        const custoTotal = (func.salario + func.beneficios) * (1 + func.encargos / 100) * func.quantidade;
                        const custoHora = custoTotal / HORAS_TRABALHADAS_MES;
                        return (
                          <tr key={func.id} className="border-b hover:bg-slate-50">
                            <td className="px-3 py-2">
                              <Input
                                type="text"
                                value={func.nome}
                                onChange={(e) => atualizarFuncionario(func.id, "nome", e.target.value)}
                                placeholder="Ex: Instalador Sênior"
                                className="w-full"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="number"
                                value={func.salario}
                                onChange={(e) => atualizarFuncionario(func.id, "salario", parseFloat(e.target.value) || 0)}
                                className="w-full text-center"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="number"
                                value={func.beneficios}
                                onChange={(e) => atualizarFuncionario(func.id, "beneficios", parseFloat(e.target.value) || 0)}
                                className="w-full text-center"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="number"
                                value={func.encargos}
                                onChange={(e) => atualizarFuncionario(func.id, "encargos", parseFloat(e.target.value) || 0)}
                                className="w-full text-center"
                              />
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                type="number"
                                value={func.quantidade}
                                onChange={(e) => atualizarFuncionario(func.id, "quantidade", parseFloat(e.target.value) || 1)}
                                className="w-full text-center"
                              />
                            </td>
                            <td className="px-3 py-2 text-center font-semibold">
                              R$ {custoTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                            <td className="px-3 py-2 text-center font-semibold">
                              R$ {custoHora.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/h
                            </td>
                            <td className="px-3 py-2 text-center">
                              <button
                                onClick={() => deletarFuncionario(func.id)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Botão Adicionar Funcionário */}
                <Button
                  onClick={adicionarFuncionario}
                  variant="outline"
                  className="mb-4"
                  style={{ borderColor: CORES_TELABRAAS.bordeaux, color: CORES_TELABRAAS.bordeaux }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar funcionário
                </Button>
              </CardContent>
            </Card>

            {/* ============ TEMPO DO SERVIÇO ============ */}
            <Card className="border-2" style={{ borderColor: CORES_TELABRAAS.bordeaux }}>
              <CardHeader style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                <CardTitle className="text-white flex items-center gap-2">
                  ⏱️ Tempo do Serviço
                  <Info className="w-4 h-4" />
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <Label className="text-sm font-semibold">Tempo por m² (horas)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={valores.tempoM2}
                      onChange={(e) => handleInputChange("tempoM2", parseFloat(e.target.value) || 0)}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold">Tempo por metro linear (horas)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={valores.tempoMetroLinear}
                      onChange={(e) => handleInputChange("tempoMetroLinear", parseFloat(e.target.value) || 0)}
                      className="mt-2"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-lg" style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-white text-sm">Tempo Total (h)</p>
                      <p className="text-white text-2xl font-bold">{resultados.tempoTotalHoras.toFixed(2)} h</p>
                    </div>
                    <div>
                      <p className="text-white text-sm">Custo Total Mão de Obra</p>
                      <p className="text-white text-2xl font-bold">
                        R$ {resultados.custoMOTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* ============ ABAS DE CUSTOS ============ */}
            <Tabs defaultValue="rede" className="w-full">
              <TabsList className="grid w-full grid-cols-6 bg-slate-200">
                <TabsTrigger value="rede">Rede</TabsTrigger>
                <TabsTrigger value="corda">Corda</TabsTrigger>
                <TabsTrigger value="gancho">Gancho</TabsTrigger>
                <TabsTrigger value="buchas">Buchas</TabsTrigger>
                <TabsTrigger value="logistica">Logística</TabsTrigger>
                <TabsTrigger value="variaveis">Variáveis</TabsTrigger>
              </TabsList>

              {/* ABA: Rede */}
              <TabsContent value="rede">
                <Card>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <Label className="text-sm font-semibold">Valor do Fardo (R$)</Label>
                        <Input
                          type="number"
                          value={valores.precoFardo}
                          onChange={(e) => handleInputChange("precoFardo", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-semibold">m² por Fardo</Label>
                        <Input
                          type="number"
                          value={valores.m2Fardo}
                          onChange={(e) => handleInputChange("m2Fardo", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label className="text-sm font-semibold">Perda (%)</Label>
                        <Input
                          type="number"
                          value={valores.margemPerdaRede}
                          onChange={(e) => handleInputChange("margemPerdaRede", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                      <p className="text-sm text-slate-600">Custo/m²</p>
                      <p className="text-xl font-bold text-blue-600">R$ {resultados.custoRedePorM2.toFixed(2)}</p>
                      <p className="text-sm text-slate-600 mt-2">Custo Total</p>
                      <p className="text-xl font-bold text-blue-600">
                        R$ {resultados.custoRedeTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ABA: Corda */}
              <TabsContent value="corda">
                <Card>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <Label className="text-sm font-semibold">Preço por Metro (R$)</Label>
                        <Input
                          type="number"
                          value={valores.precoCorda}
                          onChange={(e) => handleInputChange("precoCorda", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-semibold">Perda (%)</Label>
                        <Input
                          type="number"
                          value={valores.margemPerdaRede}
                          onChange={(e) => handleInputChange("margemPerdaRede", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                      <p className="text-sm text-slate-600">Metros Necessários</p>
                      <p className="text-xl font-bold text-blue-600">{(resultados.perimetroTotalM * (1 + valores.margemPerdaRede / 100)).toFixed(2)} m</p>
                      <p className="text-sm text-slate-600 mt-2">Custo Total</p>
                      <p className="text-xl font-bold text-blue-600">
                        R$ {resultados.custoCordaTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ABA: Gancho */}
              <TabsContent value="gancho">
                <Card>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <Label className="text-sm font-semibold">Valor do Pacote (R$)</Label>
                        <Input
                          type="number"
                          value={valores.precoGanchoPacote}
                          onChange={(e) => handleInputChange("precoGanchoPacote", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-semibold">Qtd no Pacote</Label>
                        <Input
                          type="number"
                          value={valores.qtdGanchosPacote}
                          onChange={(e) => handleInputChange("qtdGanchosPacote", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label className="text-sm font-semibold">Distância entre Ganchos (m)</Label>
                        <Input
                          type="number"
                          value={valores.distanciaGanchos}
                          onChange={(e) => handleInputChange("distanciaGanchos", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                      <p className="text-sm text-slate-600">Qtd Necessária</p>
                      <p className="text-xl font-bold text-blue-600">{resultados.qtdGanchosNecessarios}</p>
                      <p className="text-sm text-slate-600 mt-2">Custo Total</p>
                      <p className="text-xl font-bold text-blue-600">
                        R$ {resultados.custoGanhoTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ABA: Buchas */}
              <TabsContent value="buchas">
                <Card>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <Label className="text-sm font-semibold">Valor do Pacote (R$)</Label>
                        <Input
                          type="number"
                          value={valores.precoBuchaPacote}
                          onChange={(e) => handleInputChange("precoBuchaPacote", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-semibold">Qtd no Pacote</Label>
                        <Input
                          type="number"
                          value={valores.qtdBuchasPacote}
                          onChange={(e) => handleInputChange("qtdBuchasPacote", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label className="text-sm font-semibold">Distância entre Buchas (m)</Label>
                        <Input
                          type="number"
                          value={valores.distanciaBuchas}
                          onChange={(e) => handleInputChange("distanciaBuchas", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                      <p className="text-sm text-slate-600">Qtd Necessária</p>
                      <p className="text-xl font-bold text-blue-600">{resultados.qtdBuchasNecessarias}</p>
                      <p className="text-sm text-slate-600 mt-2">Custo Total</p>
                      <p className="text-xl font-bold text-blue-600">
                        R$ {resultados.custoBuchaTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ABA: Logística */}
              <TabsContent value="logistica">
                <Card>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <h3 className="font-bold text-slate-900 mb-4">Logística</h3>
                        <div className="space-y-3">
                          <div>
                            <Label className="text-sm font-semibold">Combustível</Label>
                            <Input
                              type="number"
                              value={valores.combustivel}
                              onChange={(e) => handleInputChange("combustivel", parseFloat(e.target.value) || 0)}
                              className="mt-2"
                            />
                          </div>
                          <div>
                            <Label className="text-sm font-semibold">Manutenção</Label>
                            <Input
                              type="number"
                              value={valores.manutencao}
                              onChange={(e) => handleInputChange("manutencao", parseFloat(e.target.value) || 0)}
                              className="mt-2"
                            />
                          </div>
                          <div>
                            <Label className="text-sm font-semibold">Depreciação</Label>
                            <Input
                              type="number"
                              value={valores.depreciacao}
                              onChange={(e) => handleInputChange("depreciacao", parseFloat(e.target.value) || 0)}
                              className="mt-2"
                            />
                          </div>
                        </div>
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 mb-4">Deslocamento</h3>
                        <div className="space-y-3">
                          <div>
                            <Label className="text-sm font-semibold">Pedagios</Label>
                            <Input
                              type="number"
                              value={valores.pedagios || 0}
                              onChange={(e) => handleInputChange("pedagios", parseFloat(e.target.value) || 0)}
                              className="mt-2"
                            />
                          </div>
                          <div>
                            <Label className="text-sm font-semibold">Estacionamentos</Label>
                            <Input
                              type="number"
                              value={valores.estacionamentos || 0}
                              onChange={(e) => handleInputChange("estacionamentos", parseFloat(e.target.value) || 0)}
                              className="mt-2"
                            />
                          </div>
                          <div>
                            <Label className="text-sm font-semibold">Zona Azul</Label>
                            <Input
                              type="number"
                              value={valores.zonaAzul || 0}
                              onChange={(e) => handleInputChange("zonaAzul", parseFloat(e.target.value) || 0)}
                              className="mt-2"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ABA: Custos Variáveis */}
              <TabsContent value="variaveis">
                <Card>
                  <CardContent className="pt-6">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <Label className="text-sm font-semibold">% Comissão</Label>
                        <Input
                          type="number"
                          value={valores.percentualComissao}
                          onChange={(e) => handleInputChange("percentualComissao", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-semibold">% Tráfego Pago</Label>
                        <Input
                          type="number"
                          value={valores.percentualTrafegoPago}
                          onChange={(e) => handleInputChange("percentualTrafegoPago", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-semibold">Nº Parcelas</Label>
                        <Input
                          type="number"
                          value={valores.numeroParcelas}
                          onChange={(e) => handleInputChange("numeroParcelas", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-semibold">Taxa Parcela (%)</Label>
                        <Input
                          type="number"
                          value={valores.taxaParcela}
                          onChange={(e) => handleInputChange("taxaParcela", parseFloat(e.target.value) || 0)}
                          className="mt-2"
                        />
                      </div>
                    </div>
                    <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                      <p className="text-sm text-slate-600">Comissão</p>
                      <p className="text-xl font-bold text-blue-600">
                        R$ {resultados.comissao.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <p className="text-sm text-slate-600 mt-2">Tráfego Pago</p>
                      <p className="text-xl font-bold text-blue-600">
                        R$ {resultados.trafegoPago.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <p className="text-sm text-slate-600 mt-2">Taxa Maquininha</p>
                      <p className="text-xl font-bold text-blue-600">
                        R$ {resultados.taxaMaquininha.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <p className="text-sm text-slate-600 mt-2">Total Variável</p>
                      <p className="text-xl font-bold text-blue-600">
                        R$ {resultados.custoVariavelTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Botões de Ação */}
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => setDialogAberto(true)}
                className="flex-1 text-white"
                style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}
              >
                <Save className="w-4 h-4 mr-2" />
                Salvar Cálculo
              </Button>
              <Button onClick={exportarRelatorio} variant="outline" className="flex-1">
                <Download className="w-4 h-4 mr-2" />
                Exportar TXT
              </Button>
              <Button onClick={exportarJSON} variant="outline" className="flex-1">
                <Download className="w-4 h-4 mr-2" />
                Exportar JSON
              </Button>
              <Button onClick={limpar} variant="destructive" className="flex-1">
                Limpar
              </Button>
            </div>
          </div>

          {/* Painel Direito - Resultados */}
          <div className="space-y-6 overflow-y-auto max-h-screen pr-4">
            {/* Card: CAC */}
            <Card className="border-2" style={{ borderColor: CORES_TELABRAAS.bordeaux }}>
              <CardHeader style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                <CardTitle className="text-white flex items-center gap-2">🎯 CAC — Custo de Aquisição</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <Label className="text-xs font-semibold">Investimento Marketing (R$)</Label>
                    <Input
                      type="number"
                      value={valores.investimentoMarketing}
                      onChange={(e) => handleInputChange("investimentoMarketing", parseFloat(e.target.value) || 0)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">CPA (R$)</Label>
                    <Input
                      type="number"
                      value={valores.custoPorCPA}
                      onChange={(e) => handleInputChange("custoPorCPA", parseFloat(e.target.value) || 0)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Taxa Conversão (%)</Label>
                    <Input
                      type="number"
                      value={valores.taxaConversao}
                      onChange={(e) => handleInputChange("taxaConversao", parseFloat(e.target.value) || 0)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Qtd Leads</Label>
                    <div className="mt-1 p-2 bg-slate-100 rounded text-sm font-semibold">
                      {valores.custoPorCPA > 0 ? Math.floor(valores.investimentoMarketing / valores.custoPorCPA) : 0}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Qtd de Vendas</Label>
                    <div className="mt-1 p-2 bg-slate-100 rounded text-sm font-semibold">
                      {resultados.qtdVendasMarketing}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Ticket Médio (R$)</Label>
                    <Input
                      type="number"
                      value={valores.ticketMedio}
                      onChange={(e) => handleInputChange("ticketMedio", parseFloat(e.target.value) || 0)}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="border-t pt-3 space-y-2">
                  <div className="flex justify-between text-sm font-bold" style={{ color: CORES_TELABRAAS.bordeaux }}>
                    <span>CAC</span>
                    <span>R$ {resultados.cac.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold" style={{ color: CORES_TELABRAAS.bordeaux }}>
                    <span>Faturamento Provisionado</span>
                    <span>R$ {resultados.faturamentoMarketingProjetado.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Card: Resumo de Custos - Serviço Orçado */}
            <Card className="border-2" style={{ borderColor: CORES_TELABRAAS.verde }}>
              <CardHeader style={{ backgroundColor: CORES_TELABRAAS.verde }}>
                <CardTitle className="text-white">📊 Resumo de Custos - Serviço Orçado</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-2 text-sm">
                <div className="space-y-1">
                  <p className="font-bold text-xs" style={{ color: CORES_TELABRAAS.bordeaux }}>MATERIAIS</p>
                  <div className="flex justify-between ml-2">
                    <span className="text-slate-600">Rede</span>
                    <span className="font-semibold">R$ {resultados.custoRedeTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2">
                    <span className="text-slate-600">Corda</span>
                    <span className="font-semibold">R$ {resultados.custoCordaTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2">
                    <span className="text-slate-600">Gancho</span>
                    <span className="font-semibold">R$ {resultados.custoGanhoTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2">
                    <span className="text-slate-600">Buchas</span>
                    <span className="font-semibold">R$ {resultados.custoBuchaTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
                <div className="border-t pt-2 space-y-1">
                  <p className="font-bold text-xs" style={{ color: CORES_TELABRAAS.bordeaux }}>LOGÍSTICA</p>
                  <div className="flex justify-between ml-2">
                    <span className="text-slate-600">Logística</span>
                    <span className="font-semibold">R$ {resultados.custoLogisticaTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
                <div className="border-t pt-2 space-y-1">
                  <p className="font-bold text-xs" style={{ color: CORES_TELABRAAS.bordeaux }}>CUSTOS VARIÁVEIS</p>
                  <div className="flex justify-between ml-2">
                    <span className="text-slate-600">Mão de Obra</span>
                    <span className="font-semibold">R$ {resultados.custoMOTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2">
                    <span className="text-slate-600">Comissão</span>
                    <span className="font-semibold">R$ {resultados.comissao.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2">
                    <span className="text-slate-600">Taxas de Pagamento</span>
                    <span className="font-semibold">R$ {resultados.taxaMaquininha.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2">
                    <span className="text-slate-600">Impostos</span>
                    <span className="font-semibold">R$ {resultados.impostoTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2">
                    <span className="text-slate-600">Terceirizados</span>
                    <span className="font-semibold">R$ {resultados.custoTerceirizadosTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold" style={{ color: CORES_TELABRAAS.bordeaux }}>
                  <span>TOTAL DE CUSTOS</span>
                  <span>R$ {(resultados.custoTotalFinal).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Preço de Venda</span>
                  <span className="font-bold" style={{ color: CORES_TELABRAAS.verde }}>R$ {resultados.precoVendaTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Lucro Bruto</span>
                  <span className="font-bold" style={{ color: CORES_TELABRAAS.verde }}>R$ {resultados.lucroBruto.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Margem %</span>
                  <span className="font-bold" style={{ color: CORES_TELABRAAS.verde }}>{resultados.margem.toFixed(1)}%</span>
                </div>
              </CardContent>
            </Card>

            {/* Card: Custos Fixos */}
            <Card className="border-2" style={{ borderColor: CORES_TELABRAAS.bordeaux }}>
              <CardHeader style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                <CardTitle className="text-white flex items-center gap-2">🏂 Custos Fixos</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-2 mb-4 max-h-64 overflow-y-auto">
                  {valores.custosFixos.map((custo) => (
                    <div key={custo.id} className="grid grid-cols-3 gap-2 items-end p-2 bg-slate-50 rounded">
                      <div>
                        <Label className="text-xs font-semibold">Descrição</Label>
                        <Input
                          type="text"
                          value={custo.descricao}
                          onChange={(e) => {
                            const novosCustos = valores.custosFixos.map(c => c.id === custo.id ? { ...c, descricao: e.target.value } : c);
                            handleInputChange("custosFixos", novosCustos);
                          }}
                          className="mt-1 text-xs"
                          placeholder="Ex: Aluguel"
                        />
                      </div>
                      <div>
                        <Label className="text-xs font-semibold">Valor (R$)</Label>
                        <Input
                          type="number"
                          value={custo.valorMensal}
                          onChange={(e) => {
                            const novosCustos = valores.custosFixos.map(c => c.id === custo.id ? { ...c, valorMensal: parseFloat(e.target.value) || 0 } : c);
                            handleInputChange("custosFixos", novosCustos);
                          }}
                          className="mt-1 text-xs"
                          placeholder="0.00"
                        />
                      </div>
                      <button
                        onClick={() => deletarCustoFixo(custo.id)}
                        className="text-red-500 hover:text-red-700 bg-red-50 p-2 rounded"
                        title="Deletar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={adicionarCustoFixo}
                  variant="outline"
                  className="w-full mb-4"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Custo
                </Button>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div>
                    <Label className="text-xs font-semibold">Nº de Serviços/Mês</Label>
                    <Input
                      type="number"
                      value={valores.numeroServicosNoMes}
                      onChange={(e) => handleInputChange("numeroServicosNoMes", parseFloat(e.target.value) || 1)}
                      className="mt-1 text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold">Total Mensal</Label>
                    <p className="text-sm font-bold mt-2" style={{ color: CORES_TELABRAAS.bordeaux }}>
                      R$ {resultados.custoFixoMensalTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
                <div className="border-t pt-2 flex justify-between text-sm font-bold" style={{ color: CORES_TELABRAAS.bordeaux }}>
                  <span>Custo Fixo/Serviço</span>
                  <span>R$ {(resultados.custoFixoRateadoPorServico).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </CardContent>
            </Card>

            {/* Card: Custos por m² */}
            <Card className="border-2" style={{ borderColor: CORES_TELABRAAS.bordeaux }}>
              <CardHeader style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                <CardTitle className="text-white">Custos por m²</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Mão de Obra</span>
                  <span className="font-semibold">R$ {resultados.custoMOPorM2.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Rede</span>
                  <span className="font-semibold">R$ {resultados.custoRedePorM2.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Corda</span>
                  <span className="font-semibold">R$ {resultados.custoCordaPorM2.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Gancho</span>
                  <span className="font-semibold">R$ {resultados.custoGanchoPorM2.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Logística</span>
                  <span className="font-semibold">R$ {resultados.custoLogisticaPorM2.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Deslocamento</span>
                  <span className="font-semibold">R$ {resultados.custoDeslocamentoPorM2.toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold" style={{ color: CORES_TELABRAAS.bordeaux }}>
                  <span>TOTAL por m²</span>
                  <span>R$ {resultados.custoTotalPorM2.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Card: DRE - Demonstração de Resultado Provisionada */}
            <Card className="border-2" style={{ borderColor: CORES_TELABRAAS.bordeaux }}>
              <CardHeader style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                <CardTitle className="text-white">DRE - Demonstração Provisionada</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3 text-sm">
                <div className="bg-blue-50 p-2 rounded text-xs mb-3">
                  <p className="font-semibold">Quantidade de serviços/mês: <span style={{ color: CORES_TELABRAAS.bordeaux }}>{resultados.numeroServicosMes}</span></p>
                </div>
                <div className="space-y-2">
                  <div className="font-bold" style={{ color: CORES_TELABRAAS.verde }}>RECEITA</div>
                  <div className="flex justify-between ml-2 text-xs">
                    <span>Preço de Venda (unitário)</span>
                    <span>R$ {resultados.precoVendaTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2 font-bold" style={{ color: CORES_TELABRAAS.verde }}>
                    <span>RECEITA BRUTA (mês)</span>
                    <span>R$ {(resultados.precoVendaTotal * resultados.numeroServicosMes).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <div className="space-y-2 border-t pt-2">
                  <div className="font-bold">(-) CUSTOS VARIÁVEIS (mês)</div>
                  <div className="flex justify-between ml-2 text-xs">
                    <span>Materiais</span>
                    <span>-R$ {((resultados.custoRedeTotal + resultados.custoCordaTotal + resultados.custoGanhoTotal + resultados.custoBuchaTotal) * resultados.numeroServicosMes).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2 text-xs">
                    <span>Mão de Obra</span>
                    <span>-R$ {(resultados.custoMOTotal * resultados.numeroServicosMes).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2 text-xs">
                    <span>Comissão</span>
                    <span>-R$ {(resultados.comissao * resultados.numeroServicosMes).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2 text-xs">
                    <span>Taxas de Pagamento</span>
                    <span>-R$ {(resultados.taxaMaquininha * resultados.numeroServicosMes).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2 text-xs">
                    <span>Impostos</span>
                    <span>-R$ {(resultados.impostoTotal * resultados.numeroServicosMes).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2 text-xs">
                    <span>Logística</span>
                    <span>-R$ {(resultados.custoLogisticaTotal * resultados.numeroServicosMes).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between ml-2 text-xs">
                    <span>Terceirizados</span>
                    <span>-R$ {(resultados.custoTerceirizadosTotal * resultados.numeroServicosMes).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <div className="border-t pt-2">
                  <div className="flex justify-between font-bold" style={{ color: CORES_TELABRAAS.verde }}>
                    <span>MARGEM DE CONTRIBUIÇÃO (mês)</span>
                    <span>R$ {resultados.lucroMensalBruto.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-xs ml-2">
                    <span>Margem %</span>
                    <span>{resultados.margem.toFixed(1)}%</span>
                  </div>
                </div>

                <div className="border-t pt-2">
                  <div className="flex justify-between font-bold" style={{ color: CORES_TELABRAAS.bordeaux }}>
                    <span>(-) CUSTOS FIXOS (mês)</span>
                    <span>-R$ {resultados.custoFixoMensalTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <div className="border-t pt-2">
                  <div className="flex justify-between font-bold text-base" style={{ color: CORES_TELABRAAS.verde }}>
                    <span>LUCRO LÍQUIDO (mês)</span>
                    <span>R$ {resultados.lucroMensalLiquido.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-xs ml-2">
                    <span>Lucro %</span>
                    <span>{resultados.margemMensalLiquida.toFixed(1)}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Card: Indicadores */}
            <Card className="border-2" style={{ borderColor: CORES_TELABRAAS.bordeaux }}>
              <CardHeader style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                <CardTitle className="text-white">Indicadores de Performance</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 bg-blue-50 rounded">
                    <p className="text-xs text-slate-600">Margem Contribuicao</p>
                    <p className="font-bold text-base" style={{ color: CORES_TELABRAAS.verde }}>
                      {resultados.margem.toFixed(1)}%
                    </p>
                  </div>
                  <div className="p-2 bg-green-50 rounded">
                    <p className="text-xs text-slate-600">Lucro Liquido</p>
                    <p className="font-bold text-base" style={{ color: CORES_TELABRAAS.verde }}>
                      R$ {(resultados.lucroBruto - resultados.custoFixoRateadoPorServico).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="p-2 bg-red-50 rounded">
                    <p className="text-xs text-slate-600">Custo Total</p>
                    <p className="font-bold text-base" style={{ color: CORES_TELABRAAS.bordeaux }}>
                      R$ {resultados.custoTotalComRateio.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="p-2 bg-slate-50 rounded">
                    <p className="text-xs text-slate-600">Receita Total</p>
                    <p className="font-bold text-base" style={{ color: CORES_TELABRAAS.verde }}>
                      R$ {resultados.precoVendaTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>

                <div className="border-t pt-3 space-y-2">
                  <div className="font-bold">⚖️ Ponto de Equilíbrio</div>
                  <div className="flex justify-between text-xs">
                    <span>Margem de Contribuição Unitária</span>
                    <span className="font-bold">R$ {resultados.lucroBruto.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span>Custos Fixos Mensais</span>
                    <span className="font-bold">R$ {resultados.custoFixoMensalTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold border-t pt-2" style={{ color: CORES_TELABRAAS.bordeaux }}>
                    <span>Qtd mínima de serviços</span>
                    <span>{resultados.pontoEquilibrioServicos}</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold" style={{ color: CORES_TELABRAAS.verde }}>
                    <span>Faturamento mínimo</span>
                    <span>R$ {resultados.faturamentoEquilibrio.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Card: Resumo Total */}
            <Card className="border-2" style={{ borderColor: CORES_TELABRAAS.bordeaux }}>
              <CardHeader style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
                <CardTitle className="text-white">Resumo Total</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Custo Serviço</span>
                  <span className="font-semibold">
                    R$ {(resultados.custoTotalFinal - resultados.custoVariavelTotal).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Custos Variáveis</span>
                  <span className="font-semibold">
                    R$ {resultados.custoVariavelTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold" style={{ color: CORES_TELABRAAS.vermelho }}>
                  <span>CUSTO TOTAL</span>
                  <span>R$ {resultados.custoTotalFinal.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </CardContent>
            </Card>

            {/* Card: Margem de Lucro */}
            <Card className="border-4" style={{ borderColor: getCorMargem(resultados.margem) }}>
              <CardHeader style={{ backgroundColor: getCorMargem(resultados.margem) }}>
                <CardTitle className="text-white">Margem de Lucro</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 text-center">
                <p className="text-4xl font-bold" style={{ color: getCorMargem(resultados.margem) }}>
                  {resultados.margem.toFixed(2)}%
                </p>
                <p className="text-sm text-slate-600 mt-2">
                  {resultados.margem >= 20 ? "✓ Excelente" : resultados.margem >= 15 ? "⚠ Atenção" : "✗ Crítico"}
                </p>
              </CardContent>
            </Card>

            {/* Gráfico de Pizza */}
            <Card>
              <CardHeader>
                <CardTitle>Composição de Custos</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={dadosGrafico} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} outerRadius={80} fill="#8884d8" dataKey="value">
                      {CORES_GRAFICO.map((cor, index) => (
                        <Cell key={`cell-${index}`} fill={cor} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Card: Histórico */}
            {historico.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Histórico</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-96 overflow-y-auto">
                  {historico.map((calculo) => (
                    <div key={calculo.id} className="p-3 border rounded-lg bg-slate-50 flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{calculo.nome}</p>
                        <p className="text-xs text-slate-500">{calculo.data}</p>
                        <p className="text-xs text-slate-600 mt-1">Margem: {calculo.resultados.margem.toFixed(2)}%</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => carregarCalculo(calculo)}>
                          Carregar
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => deletarCalculo(calculo.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Dialog: Salvar Cálculo */}
      <Dialog open={dialogAberto} onOpenChange={setDialogAberto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Salvar Cálculo</DialogTitle>
          </DialogHeader>
          <div>
            <Label htmlFor="nome-calculo">Nome do Cálculo</Label>
            <Input
              id="nome-calculo"
              value={nomeCalculo}
              onChange={(e) => setNomeCalculo(e.target.value)}
              placeholder="Ex: Projeto Residencial - Bairro X"
              className="mt-2"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogAberto(false)}>
              Cancelar
            </Button>
            <Button onClick={salvarCalculo} className="text-white" style={{ backgroundColor: CORES_TELABRAAS.bordeaux }}>
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
