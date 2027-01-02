import { useForm } from "@tanstack/react-form";
import { BookOpen, GraduationCap, UsersIcon } from "lucide-react";
import { useEffect, useImperativeHandle, useMemo, useRef } from "react";
import type { SubmitEvent } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { useCourseVaulContext } from "@/components/course/vaul/context";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  TagsInput,
  TagsInputInput,
  TagsInputItem,
  TagsInputList,
} from "@/components/ui/tags-input";
import { DAYS, getFullDayTimeSlots } from "@/constants/times";
import { useRevealDays } from "@/hooks/use-reveal-days";
import { parseTime } from "@/lib/parser/time";
import { useSelectedGenElectivesActions } from "@/stores/selected";

export function CourseVaulForm() {
  const { t } = useTranslation();
  const { updateSession } = useSelectedGenElectivesActions();
  const revealDays = useRevealDays();
  const { setIsEditing, session, draftRef } = useCourseVaulContext();
  const instructorInputRef = useRef<HTMLInputElement>(null);

  const timeSlots = useMemo(() => getFullDayTimeSlots(), []);

  const editSchema = useMemo(
    () =>
      z.object({
        courseCode: z
          .string()
          .min(1, t("form.validation.course_code_required")),
        courseName: z
          .string()
          .min(1, t("form.validation.course_name_required")),
        day: z.enum([
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ]),
        endTime: z.string().min(1, t("form.validation.end_time_required")),
        group: z.string().min(1, t("form.validation.group_required")),
        instructor: z
          .array(z.string())
          .min(1, t("form.validation.instructor_required")),
        startTime: z.string().min(1, t("form.validation.start_time_required")),
      }),
    [t]
  );

  const form = useForm({
    defaultValues: {
      courseCode: session?.courseCode ?? "",
      courseName: session?.courseName ?? "",
      day: session?.day ?? "Monday",
      endTime: session?.end ?? "",
      group: session?.group ?? "",
      instructor: session?.instructor ?? [],
      startTime: session?.start ?? "",
    },
    onSubmit: ({ value }) => {
      if (!session) {
        return;
      }

      updateSession(session?.id, {
        courseCode: value.courseCode,
        courseName: value.courseName,
        day: value.day,
        end: value.endTime,
        group: value.group,
        instructor: value.instructor,
        start: value.startTime,
      });

      if (value.day !== session.day) {
        revealDays([value.day]);
      }

      setIsEditing(false);
    },
    validators: {
      onBlur: editSchema,
      onSubmit: editSchema,
    },
  });

  useEffect(() => {
    if (!session) {
      return;
    }

    form.reset({
      courseCode: session.courseCode,
      courseName: session.courseName,
      day: session.day,
      endTime: session.end,
      group: session.group,
      instructor: session.instructor,
      startTime: session.start,
    });
  }, [session, form]);

  useImperativeHandle(
    draftRef,
    () => ({
      hasUnsavedChanges: () => {
        const pendingInstructor = instructorInputRef.current?.value.trim();

        return !form.state.isDefaultValue || Boolean(pendingInstructor);
      },
    }),
    [form]
  );

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    void form.handleSubmit();
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <FieldGroup>
        <form.Field
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("course.course_code")}
                </FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <BookOpen />
                  </InputGroupAddon>
                  <InputGroupInput
                    aria-invalid={isInvalid}
                    id={field.name}
                    name={field.name}
                    onBlur={field.handleBlur}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                      field.handleChange(event.target.value);
                    }}
                    value={field.state.value}
                  />
                </InputGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
          name="courseCode"
        />
        <form.Field
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("course.course_name")}
                </FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <GraduationCap />
                  </InputGroupAddon>
                  <InputGroupInput
                    aria-invalid={isInvalid}
                    id={field.name}
                    name={field.name}
                    onBlur={field.handleBlur}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                      field.handleChange(event.target.value);
                    }}
                    value={field.state.value}
                  />
                </InputGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
          name="courseName"
        />
        {session && (
          <p className="text-sm text-muted-foreground">
            {t("academic.year")} {session.year}, {t("academic.semester")}{" "}
            {session.semester}
          </p>
        )}

        <form.Field
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("days_time.day")}
                </FieldLabel>
                <Select
                  onValueChange={(value) => {
                    if (value !== null) {
                      field.handleChange(value);
                    }
                  }}
                  value={field.state.value}
                >
                  <SelectTrigger
                    aria-invalid={isInvalid}
                    className="w-full"
                    id={field.name}
                  >
                    <SelectValue>
                      {t(`days_time.${field.state.value.toLowerCase()}`)}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {DAYS.map((day: (typeof DAYS)[number]) => (
                      <SelectItem key={day} value={day}>
                        {t(`days_time.${day.toLowerCase()}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
          name="day"
        />
        <div className="flex gap-4">
          <form.Field
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;

              const { endTime } = form.state.values;

              return (
                <Field className="flex-1" data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("days_time.start_time")}
                  </FieldLabel>
                  <Select
                    onValueChange={(value) => {
                      if (value !== null && value !== "") {
                        field.handleChange(value);
                      }
                    }}
                    value={field.state.value}
                  >
                    <SelectTrigger
                      aria-invalid={isInvalid}
                      className="w-full"
                      id={field.name}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots.slice(0, -1).map((time) => {
                        const isDisabled = endTime
                          ? parseTime(time) >= parseTime(endTime)
                          : false;

                        return (
                          <SelectItem
                            disabled={isDisabled}
                            key={time}
                            value={time}
                          >
                            {time}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
            name="startTime"
          />
          <form.Field
            children={(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid;

              const { startTime } = form.state.values;

              return (
                <Field className="flex-1" data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("days_time.end_time")}
                  </FieldLabel>
                  <Select
                    onValueChange={(value) => {
                      if (value !== null && value !== "") {
                        field.handleChange(value);
                      }
                    }}
                    value={field.state.value}
                  >
                    <SelectTrigger
                      aria-invalid={isInvalid}
                      className="w-full"
                      id={field.name}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots.slice(1).map((time) => {
                        const isDisabled = startTime
                          ? parseTime(time) <= parseTime(startTime)
                          : false;

                        return (
                          <SelectItem
                            disabled={isDisabled}
                            key={time}
                            value={time}
                          >
                            {time}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
            name="endTime"
          />
        </div>
        <form.Field
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("course.group")}
                </FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <UsersIcon />
                  </InputGroupAddon>
                  <InputGroupInput
                    aria-invalid={isInvalid}
                    id={field.name}
                    name={field.name}
                    onBlur={field.handleBlur}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                      field.handleChange(event.target.value);
                    }}
                    value={field.state.value}
                  />
                </InputGroup>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
          name="group"
        />
        <form.Field
          children={(field) => {
            const isInvalid =
              field.state.meta.isTouched && !field.state.meta.isValid;

            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("course.instructor")}
                </FieldLabel>
                <TagsInput
                  className="w-full"
                  onValueChange={(newTags) => {
                    field.handleChange(newTags);
                  }}
                  value={field.state.value}
                >
                  <TagsInputList>
                    {field.state.value.map((instructor) => (
                      <TagsInputItem key={instructor} value={instructor}>
                        {instructor}
                      </TagsInputItem>
                    ))}
                    <TagsInputInput
                      aria-invalid={isInvalid}
                      id={field.name}
                      onBlur={field.handleBlur}
                      placeholder={t("course.add_instructor")}
                      ref={instructorInputRef}
                    />
                  </TagsInputList>
                </TagsInput>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
          name="instructor"
        />
      </FieldGroup>
      <div className="flex gap-2">
        <Button disabled={form.state.isSubmitting} type="submit">
          {form.state.isSubmitting ? t("form.saving") : t("form.save")}
        </Button>
        <Button
          onClick={() => {
            setIsEditing(false);
            form.reset();
          }}
          type="button"
          variant="outline"
        >
          {t("form.cancel")}
        </Button>
      </div>
    </form>
  );
}
