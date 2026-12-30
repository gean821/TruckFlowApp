import type CreateAgendamentoAdminDto from "@/Dtos/agendamento/agendamentoAdminCreate.dto";
import type AgendamentoAdminUpdateDto from "@/Dtos/agendamento/agendamentoAdminUpdate.dto";
import type CheckInQrLerDto from "@/Dtos/agendamento/checkInQrLer.dto";
import { AgendamentoService } from "@/services/AgendamentoService";
import { useToastStore } from "@/stores/ToastStore";
import { useMutation, useQueryClient } from "@tanstack/vue-query";

export const useAgendamento = () => {

  const queryClient = useQueryClient();
  const service = AgendamentoService();
  const toast = useToastStore();
  const queryKey = "agendamentos";

  const createMutation = useMutation({
    mutationFn: async (payload: CreateAgendamentoAdminDto) =>
      await service.create(payload),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      toast.notify("Agendamento criado com sucesso!", "success");
    },

    onError: (error: any) => {
      const msg = error?.response?.data?.message ?? "Erro ao criar agendamento.";
      toast.notify(msg, "error");
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: AgendamentoAdminUpdateDto }) =>
      await service.update(id, payload),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      toast.notify("Agendamento atualizado!", "success");
    },

    onError: (error: any) => {
      const msg = error?.response?.data?.message ?? "Erro ao atualizar agendamento.";
      toast.notify(msg, "error");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) =>
      await service.remove(id),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      toast.notify("Agendamento removido.", "info");
    },

    onError: () => {
      toast.notify("Erro ao remover agendamento.", "error");
    }
  });

  const checkInMutation = useMutation({
    mutationFn: async (id: string) =>
      await service.checkIn(id),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      toast.notify("Check-in realizado!", "success");
    }
  });

  const lerQrCheckInMutation = useMutation({
    mutationFn: async (payload: CheckInQrLerDto) =>
      await service.lerQrCheckIn(payload),

    onError: (error: any) => {
      const msg = error?.response?.data?.message ?? "Erro ao ler o QR.";
      toast.notify(msg, "error", 5000);
    }
  });

  const checkOutMutation = useMutation({
    mutationFn: async (id: string) =>
      await service.checkOut(id),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      toast.notify("Check-out realizado!", "success");
    }
  });

  const cancelarMutation = useMutation({
    mutationFn: async (id: string) =>
      await service.cancelar(id),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      toast.notify("Agendamento cancelado.", "info");
    }
  });

  const finalizarMutation = useMutation({
    mutationFn: async ({ id, quantidadeRecebida }: { id: string; quantidadeRecebida: number }) =>
      await service.finalizar(id, quantidadeRecebida),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      toast.notify("Operação finalizada e recebimento confirmado!", "success");
    },

    onError: (error: any) => {
      const msg = error?.response?.data?.message ?? "Erro ao finalizar operação.";
      toast.notify(msg, "error");
    }
  });

  return {

    createAgendamento: createMutation.mutateAsync,
    updateAgendamento: updateMutation.mutateAsync,
    deleteAgendamento: deleteMutation.mutateAsync,

    checkIn: checkInMutation.mutateAsync,
    lerQrCheckIn: lerQrCheckInMutation.mutateAsync,
    checkOut: checkOutMutation.mutateAsync,
    cancelar: cancelarMutation.mutateAsync,
    finalizar: finalizarMutation.mutateAsync,

    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isFinalizando: finalizarMutation.isPending,
    isCheckingIn: checkInMutation.isPending,
    isLendoQr: lerQrCheckInMutation.isPending,
  };
};