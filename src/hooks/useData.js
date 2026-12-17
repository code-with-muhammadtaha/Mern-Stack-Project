import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api, { errMsg, unwrap } from "../lib/api";
import { useToast } from "../context/ToastContext";

export const useFeed = () =>
  useQuery({ queryKey: ["feed"], queryFn: async () => unwrap(await api.get("/profile/feed")) });

export const useProfile = (id) =>
  useQuery({ queryKey: ["profile", id], queryFn: async () => unwrap(await api.get(`/profile/${id}`)) });

export function useToggleLike() {
  const qc = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: async (id) => unwrap(await api.post(`/likes/${id}`)),
    onSuccess: (d, id) => {
      qc.setQueryData(["feed"], (old) =>
        old?.map((p) => (p._id === id ? { ...p, liked: d.liked, likesCount: d.likesCount } : p)),
      );
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (e) => toast.error(errMsg(e)),
  });
}

export function useToggleFollow() {
  const qc = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: async (id) => unwrap(await api.post(`/follow/${id}`)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile"] });
      qc.invalidateQueries({ queryKey: ["follow-list"] });
    },
    onError: (e) => toast.error(errMsg(e)),
  });
}
