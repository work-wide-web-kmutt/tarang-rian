import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ADD_COURSE_GUIDE_URL } from "@/lib/github";
import { cn } from "@/lib/utils";

interface DisclaimerAlertProps {
  className?: string;
}

export function DisclaimerAlert({ className }: DisclaimerAlertProps) {
  const { t } = useTranslation();

  return (
    <Alert
      className={cn("border-destructive", className)}
      variant="destructive"
    >
      <AlertTriangle />
      <AlertTitle className="text-lg font-bold">
        {t("courses.disclaimer_head")}
      </AlertTitle>
      <AlertDescription>
        <ul className="list-disc space-y-1 pl-4 text-sm">
          <li>
            {t("courses.disclaimer_text1")}{" "}
            <a
              href="https://www.facebook.com/genKMUTTofficial"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t("courses.disclaimer_text2")}
            </a>{" "}
            {t("courses.disclaimer_text3")}
          </li>
          <li>
            {t("courses.disclaimer_text4")}{" "}
            <a
              href={ADD_COURSE_GUIDE_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              {t("courses.disclaimer_text5")}
            </a>
          </li>
          <li>
            {t("courses.disclaimer_text6")}{" "}
            <a
              href="https://sinfo.kmutt.ac.th/"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t("courses.disclaimer_text7")}
            </a>
          </li>
        </ul>
      </AlertDescription>
    </Alert>
  );
}
