<template>
  <v-card rounded="lg" border data-testid="card-confirmacao">
    <v-card-item>
      <template #prepend>
        <v-avatar color="primary" variant="tonal" size="48">
          <v-icon icon="mdi-truck-check-outline" />
        </v-avatar>
      </template>
      <v-card-title class="text-h5 font-weight-bold" data-testid="card-placa">
        {{ leitura.placaVeiculo ?? "Sem placa" }}
      </v-card-title>
      <v-card-subtitle>
        {{ leitura.motoristaNome ?? "Motorista não informado" }}
        <span v-if="leitura.motoristaTelefone">
          · {{ leitura.motoristaTelefone }}</span
        >
      </v-card-subtitle>
      <template #append>
        <v-chip :color="situacao.cor" variant="tonal" size="small">
          {{ situacao.texto }}
        </v-chip>
      </template>
    </v-card-item>

    <v-divider />

    <v-card-text>
      <v-row dense>
        <v-col cols="12" sm="6">
          <div class="text-caption text-medium-emphasis">Janela</div>
          <div class="font-weight-medium">{{ janela }}</div>
        </v-col>
        <v-col cols="12" sm="6">
          <div class="text-caption text-medium-emphasis">Doca</div>
          <div class="font-weight-medium">
            {{ leitura.localDescarga ?? "—" }}
            <span v-if="leitura.unidadeEntrega" class="text-medium-emphasis">
              · {{ leitura.unidadeEntrega }}
            </span>
          </div>
        </v-col>
        <v-col cols="12" sm="6">
          <div class="text-caption text-medium-emphasis">Fornecedor</div>
          <div class="font-weight-medium">
            {{ leitura.fornecedorNome ?? "—" }}
          </div>
        </v-col>
        <v-col cols="12" sm="6">
          <div class="text-caption text-medium-emphasis">Produto</div>
          <div class="font-weight-medium">{{ leitura.produto ?? "—" }}</div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="text-caption text-medium-emphasis">Nota fiscal</div>
          <div class="font-weight-medium">
            {{ leitura.notaFiscalNumero ?? "—" }}
          </div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="text-caption text-medium-emphasis">Carga</div>
          <div class="font-weight-medium">{{ peso }}</div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="text-caption text-medium-emphasis">Veículo</div>
          <div class="font-weight-medium">{{ leitura.tipoVeiculo ?? "—" }}</div>
        </v-col>
        <v-col cols="6" sm="3">
          <div class="text-caption text-medium-emphasis">Código</div>
          <div class="font-weight-medium text-mono">
            {{ leitura.codigoCurto }}
          </div>
        </v-col>
      </v-row>
    </v-card-text>

    <v-card-actions class="pa-4 pt-0">
      <v-btn variant="text" :disabled="confirmando" @click="$emit('descartar')">
        Descartar
      </v-btn>
      <v-spacer />
      <v-btn
        color="primary"
        variant="flat"
        size="large"
        prepend-icon="mdi-check"
        :loading="confirmando"
        data-testid="btn-confirmar-checkin"
        @click="$emit('confirmar')"
      >
        Confirmar check-in
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { format, parseISO } from "date-fns";
import type CheckInQrLeituraResponse from "@/Dtos/agendamento/checkInQrLeituraResponse.dto";

const props = defineProps<{
  leitura: CheckInQrLeituraResponse;
  confirmando: boolean;
}>();
defineEmits<{ confirmar: []; descartar: [] }>();

const janela = computed(() => {
  const inicio = parseISO(props.leitura.dataInicio);
  const fim = parseISO(props.leitura.dataFim);
  return `${format(inicio, "dd/MM")} · ${format(inicio, "HH:mm")}–${format(fim, "HH:mm")}`;
});

const situacao = computed(() => {
  const m = props.leitura.minutosAteInicio;
  if (props.leitura.situacaoChegada === "Adiantado") {
    const h = Math.floor(m / 60);
    const texto =
      h > 0 ? `${h}h${String(m % 60).padStart(2, "0")}` : `${m} min`;
    return { cor: "info", texto: `Adiantado · janela começa em ${texto}` };
  }
  return { cor: "success", texto: "No horário" };
});

const peso = computed(() =>
  props.leitura.pesoCarga != null
    ? `${props.leitura.pesoCarga.toLocaleString("pt-BR")} kg`
    : "—",
);
</script>

<style scoped>
.text-mono {
  font-family: ui-monospace, monospace;
  letter-spacing: 0.08em;
}
</style>
