import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewService } from '@/services/review.service';
import { Review } from '@/types/models';

export function useMyReviews() {
  const query = useQuery({
    queryKey: ['my-reviews'],
    queryFn: () => reviewService.getMyReviews(),
  });

  return {
    reviews: query.data || [],
    isLoading: query.isLoading,
    error: query.error as Error | null,
  };
}

export function useVehicleReviews(vehicleId: string) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['vehicle-reviews', vehicleId],
    queryFn: () => reviewService.getVehicleReviews(vehicleId),
    enabled: !!vehicleId,
  });

  const submitReviewMutation = useMutation({
    mutationFn: (data: Partial<Review>) => reviewService.submitVehicleReview({ ...data, vehicleId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicle-reviews', vehicleId] });
      queryClient.invalidateQueries({ queryKey: ['my-reviews'] });
    },
  });

  return {
    reviews: query.data || [],
    isLoading: query.isLoading,
    error: query.error as Error | null,
    submitReview: submitReviewMutation.mutateAsync,
    isSubmitting: submitReviewMutation.isPending,
  };
}

export function useSubmitBookingReviews() {
  const queryClient = useQueryClient();

  const submitVehicleReview = useMutation({
    mutationFn: (data: { bookingId: string; rating: number; body?: string }) =>
      reviewService.submitVehicleReview(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-reviews'] });
      queryClient.invalidateQueries({ queryKey: ['booking'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['renter-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
    },
  });

  const submitHostReview = useMutation({
    mutationFn: (data: { bookingId: string; hostRating: number; hostComment?: string }) =>
      reviewService.submitHostReview(data as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-reviews'] });
      queryClient.invalidateQueries({ queryKey: ['booking'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['renter-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
    },
  });

  const submitRenterReview = useMutation({
    mutationFn: (data: { bookingId: string; renterRating: number; renterComment?: string }) =>
      reviewService.submitRenterReview(data as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-reviews'] });
      queryClient.invalidateQueries({ queryKey: ['booking'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['business-bookings'] });
    },
  });

  return {
    submitVehicleReview: submitVehicleReview.mutateAsync,
    isSubmittingVehicle: submitVehicleReview.isPending,
    submitHostReview: submitHostReview.mutateAsync,
    isSubmittingHost: submitHostReview.isPending,
    submitRenterReview: submitRenterReview.mutateAsync,
    isSubmittingRenter: submitRenterReview.isPending,
  };
}
