<template>
  <div class="camera-wrapper">
    <v-alert v-if="erro" type="warning" variant="tonal" density="compact">
      {{ erro }}
    </v-alert>
    <QrcodeStream
      v-else
      :paused="pausado"
      :formats="['qr_code']"
      :constraints="{ facingMode: 'environment' }"
      @detect="aoDetectar"
      @camera-on="carregando = false"
      @error="aoFalhar"
    >
      <div
        v-if="carregando"
        class="d-flex align-center justify-center fill-height"
      >
        <v-progress-circular indeterminate color="white" />
      </div>
    </QrcodeStream>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { QrcodeStream, setZXingModuleOverrides } from "vue-qrcode-reader";
import zxingWasmUrl from "zxing-wasm/reader/zxing_reader.wasm?url";

setZXingModuleOverrides({
  locateFile: (path: string, prefix: string) =>
    path.endsWith(".wasm") ? zxingWasmUrl : prefix + path,
});

defineProps<{ pausado: boolean }>();
const emit = defineEmits<{ lido: [codigo: string] }>();

const erro = ref<string | null>(null);
const carregando = ref(true);

const aoDetectar = (codigos: { rawValue: string }[]) => {
  const valor = codigos[0]?.rawValue?.trim();
  if (valor) emit("lido", valor);
};

const aoFalhar = (e: Error) => {
  carregando.value = false;
  erro.value =
    e.name === "NotAllowedError"
      ? "Permissão de câmera negada. Libere a câmera no navegador ou use o leitor/teclado."
      : e.name === "NotFoundError"
        ? "Nenhuma câmera encontrada neste computador."
        : "Não foi possível abrir a câmera.";
};
</script>

<style scoped>
.camera-wrapper {
  border-radius: 12px;
  overflow: hidden;
  background: #111;
  aspect-ratio: 4 / 3;
  max-width: 480px;
  width: 100%;
}
</style>
