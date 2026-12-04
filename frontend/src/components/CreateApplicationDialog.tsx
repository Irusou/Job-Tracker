import { BACKEND_PATH } from "@/config/url";
import { statusConfig } from "@/constants/applicationStatus";
import {
  Alert,
  Button,
  CloseButton,
  Dialog,
  Field,
  Input,
  NativeSelect,
  Portal,
} from "@chakra-ui/react";
import { useState } from "react";
import { useRevalidator } from "react-router";

type ApplicationLocation = "REMOTE" | "ONSITE" | "HYBRID";

type ApplicationStatus =
  | "APPLIED"
  | "REJECTED"
  | "GHOSTED"
  | "WAITFORREPLY"
  | "NOANSWER"
  | "ACCEPTED"
  | "INTERVIEWING";

type FormField =
  "position" | "company" | "location" | "salary" | "appliedAt" | "lastReply";

type FormErrors = Partial<Record<FormField, string>>;

const MIN_SALARY = 920; // valor salario minimo nacional 12/2026

const statuses = Object.entries(statusConfig).map(([value, cfg]) => ({
  value,
  label: cfg.label,
}));

const locationOptions = [
  {
    value: "REMOTE",
    label: "Remote",
  },
  {
    value: "HYBRID",
    label: "Hybrid",
  },
  {
    value: "ONSITE",
    label: "On-site",
  },
];

export default function CreateApplicationDialog() {
  const revalidator = useRevalidator();

  const [position, setPosition] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState<ApplicationLocation>("REMOTE");
  const [hours, setHours] = useState("");
  const [salary, setSalary] = useState("");
  const [appliedAt, setAppliedAt] = useState("");
  const [status, setStatus] = useState<ApplicationStatus>("APPLIED");
  const [lastReply, setLastReply] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const clearError = (field: FormField) =>
    setErrors((prev) => ({ ...prev, [field]: undefined }));

  const resetForm = () => {
    setPosition("");
    setCompany("");
    setLocation("REMOTE");
    setHours("");
    setSalary("");
    setAppliedAt("");
    setStatus("APPLIED");
    setLastReply("");
    setErrors({});
    setSubmitError(null);
  };

  const validate = (): FormErrors => {
    const e: FormErrors = {};

    if (!position.trim()) e.position = "Position is required";
    if (!company.trim()) e.company = "Company is required";
    if (!location) e.location = "Location is required";
    if (!appliedAt) e.appliedAt = "Applied date is required";

    if (!salary) {
      e.salary = "Salary is required";
    } else {
      const value = Number(salary);
      if (Number.isNaN(value)) e.salary = "Salary must be a number";
      else if (value < MIN_SALARY)
        e.salary = `Salary can't be below ${MIN_SALARY}`;
    }

    // ISO dates (YYYY-MM-DD) compare correctly as strings
    if (lastReply && appliedAt && lastReply < appliedAt)
      e.lastReply = "Last reply can't be before the application date";

    return e;
  };

  // Tries to read a message from the API error response
  const getApiErrorMessage = async (response: Response) => {
    try {
      const data = await response.json();
      const message = data?.message ?? data?.error;
      if (Array.isArray(message)) return message.join(", ");
      if (typeof message === "string") return message;
    } catch {
      // response had no JSON body
    }

    if (response.status === 401 || response.status === 403)
      return "You're not signed in or don't have permission. Sign in again and retry.";
    if (response.status >= 500)
      return "The server had a problem. Please try again in a moment.";
    return "Failed to create application.";
  };

  const handleSubmit = async () => {
    const validation = validate();
    setErrors(validation);
    setSubmitError(null);
    if (Object.keys(validation).length > 0) return;

    try {
      setIsLoading(true);

      const response = await fetch(`${BACKEND_PATH}/applications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          position,
          company,
          location,
          hours,
          salary: salary ? Number(salary) : null,
          appliedAt: new Date(appliedAt).toISOString(),
          status,
          lastReply: lastReply ? new Date(lastReply).toISOString() : null,
        }),
      });

      if (!response.ok) {
        throw new Error(await getApiErrorMessage(response));
      }

      resetForm();

      revalidator.revalidate();
    } catch (error) {
      console.error("Failed to create application:", error);

      // fetch itself rejects with a TypeError when the server is unreachable
      setSubmitError(
        error instanceof TypeError
          ? "Can't reach the server. Check your connection and try again."
          : error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog.Root
      onOpenChange={(e) => {
        if (!e.open) {
          setErrors({});
          setSubmitError(null);
        }
      }}
    >
      <Dialog.Trigger asChild>
        <Button colorPalette="blue">+ Add Application</Button>
      </Dialog.Trigger>

      <Portal>
        <Dialog.Backdrop />

        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Add Application</Dialog.Title>
            </Dialog.Header>

            <Dialog.Body>
              {submitError && (
                <Alert.Root status="error" mb="4">
                  <Alert.Indicator />
                  <Alert.Content>
                    <Alert.Title>Couldn't create the application</Alert.Title>
                    <Alert.Description>{submitError}</Alert.Description>
                  </Alert.Content>
                </Alert.Root>
              )}

              <Field.Root mb="4" required invalid={!!errors.position}>
                <Field.Label>Position</Field.Label>

                <Input
                  placeholder="e.g. React Developer"
                  value={position}
                  onChange={(e) => {
                    setPosition(e.target.value);
                    clearError("position");
                  }}
                />
                <Field.ErrorText>{errors.position}</Field.ErrorText>
              </Field.Root>

              <Field.Root mb="4" required invalid={!!errors.company}>
                <Field.Label>Company</Field.Label>

                <Input
                  placeholder="e.g. Acme"
                  value={company}
                  onChange={(e) => {
                    setCompany(e.target.value);
                    clearError("company");
                  }}
                />
                <Field.ErrorText>{errors.company}</Field.ErrorText>
              </Field.Root>

              <Field.Root mb="4" required invalid={!!errors.location}>
                <Field.Label>Location</Field.Label>

                <NativeSelect.Root>
                  <NativeSelect.Field
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value as ApplicationLocation);
                      clearError("location");
                    }}
                  >
                    {locationOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </NativeSelect.Field>
                </NativeSelect.Root>
                <Field.ErrorText>{errors.location}</Field.ErrorText>
              </Field.Root>

              <Field.Root mb="4">
                <Field.Label>Working Hours</Field.Label>

                <Input
                  placeholder="e.g. Full time"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                />
              </Field.Root>

              <Field.Root mb="4" required invalid={!!errors.salary}>
                <Field.Label>Salary</Field.Label>

                <Input
                  type="number"
                  placeholder="e.g. 1600"
                  value={salary}
                  min={MIN_SALARY}
                  step={50}
                  onChange={(e) => {
                    setSalary(e.target.value);
                    clearError("salary");
                  }}
                />
                <Field.ErrorText>{errors.salary}</Field.ErrorText>
              </Field.Root>

              <Field.Root mb="4" required invalid={!!errors.appliedAt}>
                <Field.Label>Applied At</Field.Label>

                <Input
                  type="date"
                  value={appliedAt}
                  onChange={(e) => {
                    setAppliedAt(e.target.value);
                    clearError("appliedAt");
                    clearError("lastReply");
                  }}
                />
                <Field.ErrorText>{errors.appliedAt}</Field.ErrorText>
              </Field.Root>

              <Field.Root mb="4">
                <Field.Label>Status</Field.Label>

                <NativeSelect.Root>
                  <NativeSelect.Field
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as ApplicationStatus)
                    }
                  >
                    {statuses.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </NativeSelect.Field>
                </NativeSelect.Root>
              </Field.Root>

              <Field.Root invalid={!!errors.lastReply}>
                <Field.Label>Last Reply</Field.Label>

                <Input
                  type="date"
                  value={lastReply}
                  onChange={(e) => {
                    setLastReply(e.target.value);
                    clearError("lastReply");
                  }}
                />
                <Field.ErrorText>{errors.lastReply}</Field.ErrorText>
              </Field.Root>
            </Dialog.Body>

            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline">Cancel</Button>
              </Dialog.ActionTrigger>

              <Button
                colorPalette="blue"
                onClick={handleSubmit}
                loading={isLoading}
              >
                Create Application
              </Button>
            </Dialog.Footer>

            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
