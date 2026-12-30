import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, ref } from "vue";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";
import PortariaCheckInView from "../PortariaCheckInView.vue";

const lerQrCheckIn = vi.fn();
const checkIn = vi.fn();

vi.mock("@/hooks/useAgendamento", () => ({
  useAgendamento: () => ({
    lerQrCheckIn,
    checkIn,
    isLendoQr: ref(false),
    isCheckingIn: ref(false),
  }),
}));

vi.mock("@/components/portaria/QrCameraLeitor.vue", () => ({
  default: defineComponent({
    name: "QrCameraLeitor",
    props: { pausado: Boolean },
    emits: ["lido"],
    template: "<div data-testid='camera' />",
  }),
}));

const leitura = {
  agendamentoId: "ag-1",
  status: "Agendado",
  codigoCurto: "K7M2-9QXP",
  lidoPor: "Qr",
  placaVeiculo: "RQT4E21",
  dataInicio: "2026-12-29T12:00:00Z",
  dataFim: "2026-12-29T13:00:00Z",
  situacaoChegada: "Adiantado",
  minutosAteInicio: 30,
};

let wrapper: VueWrapper;

function montar() {
  wrapper = mount(PortariaCheckInView, {
    attachTo: document.body,
    global: { plugins: [createVuetify({ components, directives })] },
  });
  return wrapper;
}

const campo = () => wrapper.get<HTMLInputElement>("[data-testid='campo-codigo'] input");

async function bipar(texto: string) {
  await campo().setValue(texto);
  await campo().trigger("keydown", { key: "Enter" });
  await flushPromises();
}

async function ligarCamera() {
  await wrapper.get("[data-testid='btn-camera']").trigger("click");
  await flushPromises();
  return wrapper.getComponent({ name: "QrCameraLeitor" });
}

describe("PortariaCheckInView", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout"] });
    lerQrCheckIn.mockReset();
    checkIn.mockReset();
  });

  afterEach(() => {
    wrapper.unmount();
    vi.useRealTimers();
  });

  it("ignora a mesma leitura repetida em menos de 3s e limpa o campo", async () => {
    lerQrCheckIn.mockRejectedValue(new Error("não encontrado"));
    montar();

    await bipar("ZZZZ-ZZZZ");
    await bipar("ZZZZ-ZZZZ");

    expect(lerQrCheckIn).toHaveBeenCalledTimes(1);
    expect(campo().element.value).toBe("");
  });

  it("depois de 3s a mesma leitura volta a ser enviada", async () => {
    lerQrCheckIn.mockRejectedValue(new Error("não encontrado"));
    montar();

    await bipar("ZZZZ-ZZZZ");
    vi.advanceTimersByTime(3001);
    await bipar("ZZZZ-ZZZZ");

    expect(lerQrCheckIn).toHaveBeenCalledTimes(2);
  });

  it("a câmera não relê o QR que acabou de ser confirmado", async () => {
    lerQrCheckIn.mockResolvedValue(leitura);
    checkIn.mockResolvedValue(undefined);
    montar();
    const camera = await ligarCamera();

    camera.vm.$emit("lido", "TF1.token.assinatura");
    await flushPromises();
    await wrapper.get("[data-testid='btn-confirmar-checkin']").trigger("click");
    await flushPromises();
    camera.vm.$emit("lido", "TF1.token.assinatura");
    await flushPromises();

    expect(checkIn).toHaveBeenCalledWith("ag-1");
    expect(lerQrCheckIn).toHaveBeenCalledTimes(1);
  });

  it("o leitor/teclado ainda pode reler o QR confirmado", async () => {
    lerQrCheckIn.mockResolvedValue(leitura);
    checkIn.mockResolvedValue(undefined);
    montar();
    const camera = await ligarCamera();

    camera.vm.$emit("lido", "TF1.token.assinatura");
    await flushPromises();
    await wrapper.get("[data-testid='btn-confirmar-checkin']").trigger("click");
    await flushPromises();
    await bipar("TF1.token.assinatura");

    expect(lerQrCheckIn).toHaveBeenCalledTimes(2);
  });

  it("devolve o foco ao campo quando um botão toma o foco", async () => {
    montar();
    await flushPromises();
    const botao = wrapper.get<HTMLButtonElement>("[data-testid='btn-camera']").element;

    botao.focus();
    await campo().trigger("blur");
    vi.advanceTimersByTime(200);

    expect(document.activeElement).toBe(campo().element);
  });

  it("não rouba o foco de outro campo de texto", async () => {
    montar();
    await flushPromises();
    const outro = document.createElement("input");
    document.body.appendChild(outro);

    outro.focus();
    await campo().trigger("blur");
    vi.advanceTimersByTime(200);

    expect(document.activeElement).toBe(outro);
    outro.remove();
  });
});
