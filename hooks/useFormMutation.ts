"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { getErrorMessage } from "@/lib/errors";

type Options<TData, TVariables> = {
  mutationFn: (variables: TVariables) => Promise<TData>;
  invalidateKeys?: string[][];
  onSuccess?: (data: TData) => void;
  onError?: (errorMessage: string) => void;
};

export function useFormMutation<TData = unknown, TVariables = unknown>({
  mutationFn,
  invalidateKeys = [],
  onSuccess,
  onError,
}: Options<TData, TVariables>) {
  const queryClient = useQueryClient();

  const mutation = useMutation<TData, Error, TVariables>({
    mutationFn,
    onSuccess: (data) => {
      invalidateKeys.forEach((key) =>
        queryClient.invalidateQueries({ queryKey: key }),
      );
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(getErrorMessage(error));
    },
  });

  const errorMessage = isAxiosError(mutation.error)
    ? getErrorMessage(mutation.error)
    : null;

  return { ...mutation, errorMessage };
}
