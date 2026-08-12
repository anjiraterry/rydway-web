"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import RatingStars from "@/components/pages/review/RatingStars";
import { useSubmitBookingReviews } from "@/hooks/useReviews";
import { toast } from "sonner";
import { Loader2, Car, User } from "lucide-react";

interface LeaveReviewDialogProps {
  bookingId: string;
  vehicleName: string;
  hostName: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function LeaveReviewDialog({
  bookingId,
  vehicleName,
  hostName,
  isOpen,
  onClose,
  onSuccess,
}: LeaveReviewDialogProps) {
  const [step, setStep] = useState<1 | 2>(1);
  
  // Vehicle Review state
  const [vehicleRating, setVehicleRating] = useState(0);
  const [vehicleComment, setVehicleComment] = useState("");

  // Host Review state
  const [hostRating, setHostRating] = useState(0);
  const [hostComment, setHostComment] = useState("");

  const { submitVehicleReview, submitHostReview, isSubmittingVehicle, isSubmittingHost } = useSubmitBookingReviews();

  const handleNext = () => {
    if (vehicleRating === 0) {
      toast.error("Please provide a rating for the vehicle");
      return;
    }
    setStep(2);
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleSubmit = async () => {
    if (hostRating === 0) {
      toast.error("Please provide a rating for the host");
      return;
    }

    try {
      // 1. Submit Vehicle Review
      await submitVehicleReview({
        bookingId,
        rating: vehicleRating,
        body: vehicleComment.trim() || undefined,
      });

      // 2. Submit Host Review
      await submitHostReview({
        bookingId,
        hostRating,
        hostComment: hostComment.trim() || undefined,
      });

      toast.success("Thank you! Your reviews have been submitted successfully.");
      onSuccess?.();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to submit reviews. You might have already reviewed this booking.");
    }
  };

  const isSubmitting = isSubmittingVehicle || isSubmittingHost;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-[450px] rounded-3xl font-secondary">
        <DialogHeader>
          <DialogTitle className="font-primary text-xl flex items-center gap-2">
            Leave a Review
          </DialogTitle>
          <DialogDescription>
            Share your experience to help our community.
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <div className="space-y-5 py-4">
            <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl">
              <div className="p-2 bg-primary/10 rounded-xl text-primary">
                <Car className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-semibold text-sm font-primary">{vehicleName}</h4>
                <p className="text-xs text-muted-foreground">Rate the vehicle condition and driving experience</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Vehicle Rating</label>
              <RatingStars value={vehicleRating} onChange={setVehicleRating} size="lg" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Comments (Optional)</label>
              <Textarea
                placeholder="How did the car perform? Was it clean and well-maintained?"
                value={vehicleComment}
                onChange={(e) => setVehicleComment(e.target.value)}
                rows={3}
                className="rounded-xl resize-none text-sm"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button variant="outline" onClick={onClose} className="rounded-xl text-xs font-primary">
                Cancel
              </Button>
              <Button onClick={handleNext} disabled={vehicleRating === 0} className="rounded-xl text-xs font-primary bg-primary text-white">
                Next: Review Host
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-5 py-4">
            <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl">
              <div className="p-2 bg-primary/10 rounded-xl text-primary">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-semibold text-sm font-primary">{hostName}</h4>
                <p className="text-xs text-muted-foreground">Rate the host's communication and service</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Host Rating</label>
              <RatingStars value={hostRating} onChange={setHostRating} size="lg" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Comments (Optional)</label>
              <Textarea
                placeholder="How was the host's responsiveness? Was the pickup/dropoff smooth?"
                value={hostComment}
                onChange={(e) => setHostComment(e.target.value)}
                rows={3}
                className="rounded-xl resize-none text-sm"
              />
            </div>

            <DialogFooter className="pt-2 flex justify-between sm:justify-between items-center w-full gap-2">
              <Button variant="ghost" onClick={handleBack} disabled={isSubmitting} className="rounded-xl text-xs font-primary">
                Back
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={onClose} disabled={isSubmitting} className="rounded-xl text-xs font-primary">
                  Cancel
                </Button>
                <Button onClick={handleSubmit} disabled={hostRating === 0 || isSubmitting} className="rounded-xl text-xs font-primary bg-primary text-white">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Reviews"
                  )}
                </Button>
              </div>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
