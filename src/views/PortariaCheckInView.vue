<template>
  <v-container class="py-6" style="max-width: 1100px">
    <div class="d-flex align-center mb-6">
      <div>
        <h1 class="text-h5 font-weight-bold">Check-in por QR</h1>
        <div class="text-body-2 text-medium-emphasis">
          Leia o QR do ticket do motorista (câmera ou leitor) ou digite o
          código. Confira os dados e confirme.
        </div>
      </div>
      <v-spacer />
      <v-btn
        :color="cameraAtiva ? 'primary' : undefined"
        :variant="cameraAtiva ? 'flat' : 'outlined'"
        prepend-icon="mdi-camera"
        data-testid="btn-camera"
        @click="
          cameraAtiva = !cameraAtiva;
          focarCampo();
        "
      >
        {{ cameraAtiva ? "Desligar câmera" : "Usar câmera" }}
      </v-btn>
    </div>

    <v-row>
      <v-col cols="12" :md="cameraAtiva ? 6 : 12">
        <v-text-field
          ref="campo"
          v-model="codigo"
          label="QR ou código do ticket"
          placeholder="Aponte o leitor ou digite ex.: K7M2-9QXP"
          prepend-inner-icon="mdi-qrcode-scan"
          variant="outlined"
          autocomplete="off"
          :loading="isLendoQr"
          hide-details
          data-testid="campo-codigo"
          @keydown.enter.prevent="lerCodigo(codigo)"
          @blur="manterFoco"
        />

        <CheckInQrConfirmacaoCard
          v-if="leitura"
          class="mt-4"
          :leitura="leitura"
          :confirmando="isCheckingIn"
          @confirmar="confirmarCheckIn"
          @descartar="descartar"
        />

        <v-sheet
          v-if="!leitura"
          class="mt-4 pa-8 text-center text-medium-emphasis"
          border
          rounded="lg"
        >
          <v-icon icon="mdi-qrcode" size="48" class="mb-2" />
          <div>Aguardando leitura…</div>
        </v-sheet>
      </v-col>

      <v-col v-if="cameraAtiva" cols="12" md="6">
        <QrCameraLeitor :pausado="!!leitura || isLendoQr" @lido="lerDaCamera" />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import CheckInQrConfirmacaoCard from "@/components/portaria/CheckInQrConfirmacaoCard.vue";
import QrCameraLeitor from "@/components/portaria/QrCameraLeitor.vue";
import type CheckInQrLeituraResponse from "@/Dtos/agendamento/checkInQrLeituraResponse.dto";
import { useAgendamento } from "@/hooks/useAgendamento";

const { lerQrCheckIn, checkIn, isLendoQr, isCheckingIn } = useAgendamento();

const codigo = ref("");
const campo = ref<{ focus: () => void } | null>(null);
const cameraAtiva = ref(false);
const leitura = ref<CheckInQrLeituraResponse | null>(null);

let ultimoLido = { valor: "", em: 0 };
let ultimoConfirmado = "";

const focarCampo = () => nextTick(() => campo.value?.focus());

const lerCodigo = async (valor: string) => {
  const limpo = valor.trim();
  codigo.value = "";
  if (!limpo || isLendoQr.value) return;

  const agora = Date.now();
  if (limpo === ultimoLido.valor && agora - ultimoLido.em < 3000) return;
  ultimoLido = { valor: limpo, em: agora };

  leitura.value = null;

  try {
    leitura.value = await lerQrCheckIn({ codigo: limpo });
  } catch {
    leitura.value = null;
  } finally {
    focarCampo();
  }
};

const confirmarCheckIn = async () => {
  if (!leitura.value) return;
  try {
    await checkIn(leitura.value.agendamentoId);
    ultimoConfirmado = ultimoLido.valor;
    leitura.value = null;
    ultimoLido = { valor: "", em: 0 };
  } finally {
    focarCampo();
  }
};

const descartar = () => {
  leitura.value = null;
  ultimoLido = { valor: "", em: 0 };
  focarCampo();
};

const lerDaCamera = (valor: string) => {
  if (valor.trim() === ultimoConfirmado) return;
  lerCodigo(valor);
};

const manterFoco = () => {
  setTimeout(() => {
    const ativo = document.activeElement;
    if (!ativo?.matches("input, textarea, select, [contenteditable]")) {
      campo.value?.focus();
    }
  }, 150);
};

onMounted(() => {
  focarCampo();
  window.addEventListener("focus", focarCampo);
});
onBeforeUnmount(() => window.removeEventListener("focus", focarCampo));
</script>
