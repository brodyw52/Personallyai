"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useRouter } from "next/navigation"

interface UpgradePromptProps {
  isOpen: boolean
  onClose: () => void
  limitType: "emails" | "leadRuns"
}

export function UpgradePrompt({ isOpen, onClose, limitType }: UpgradePromptProps) {
  const router = useRouter()

  const handleUpgrade = () => {
    router.push("/pricing")
    onClose()
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Limit Reached</AlertDialogTitle>
          <AlertDialogDescription>
            {limitType === "emails"
              ? "You've reached your monthly email generation limit. Upgrade your plan to generate more emails."
              : "You've reached your monthly lead generation run limit. Upgrade your plan to run more searches."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleUpgrade} className="bg-gradient-to-r from-purple-600 to-cyan-600">
            View Plans
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
