"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { MemberDetail, TeamApiClient } from "@team/contracts";
import { Avatar } from "./Avatar";
import { RoleBadge } from "./RoleBadge";

export interface MemberDetailDialogProps {
  memberId: string | null;
  apiClient: TeamApiClient;
  onClose: () => void;
}

export function MemberDetailDialog({
  memberId,
  apiClient,
  onClose,
}: MemberDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const [detail, setDetail] = useState<MemberDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadMemberDetail = useCallback(
    async (id: string) => {
      setLoading(true);
      setErrorMessage(null);
      setDetail(null);
      try {
        const data = await apiClient.getMemberById(id);
        setDetail(data);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Không thể tải hồ sơ chi tiết thành viên."
        );
      } finally {
        setLoading(false);
      }
    },
    [apiClient]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (memberId) {
      if (!dialog.open) {
        dialog.showModal();
      }
      void loadMemberDetail(memberId);
    } else if (dialog.open) {
      dialog.close();
    }
  }, [memberId, loadMemberDetail]);

  // Light-dismiss fallback for browsers without native closedby support (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (
      typeof HTMLDialogElement !== "undefined" &&
      "closedBy" in HTMLDialogElement.prototype
    ) {
      return;
    }

    const isOutside = (event: PointerEvent): boolean => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };
    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const handleNativeClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = "";
    }
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleNativeClose}
      {...({ closedby: "any" } as Record<string, string>)}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl border border-[#E4E4E7] bg-white p-0 text-[#09090B] shadow-2xl"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E4E4E7] bg-white/95 px-6 py-4 backdrop-blur-xs">
        <div className="flex items-center gap-2.5">
          {detail ? <RoleBadge role={detail.role} /> : null}
          <h1
            id={titleId}
            className="font-display text-lg font-bold tracking-tight text-[#09090B] sm:text-xl"
          >
            {detail ? detail.fullName : "Hồ sơ thành viên"}
          </h1>
        </div>
        <button
          type="button"
          autoFocus
          onClick={() => dialogRef.current?.close("close")}
          aria-label="Đóng hồ sơ thành viên"
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] text-[#3F3F46] transition-colors hover:border-[#18181B] hover:bg-[#18181B] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <svg
            aria-hidden="true"
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
          </svg>
        </button>
      </div>

      <div className="p-6 sm:p-8">
        {loading ? (
          <div
            aria-busy="true"
            aria-label="Đang tải hồ sơ chi tiết"
            className="space-y-5"
          >
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 animate-pulse rounded-2xl bg-[#E8ECF0]" />
              <div className="flex-1 space-y-2.5">
                <div className="h-5 w-48 animate-pulse rounded bg-[#E8ECF0]" />
                <div className="h-4 w-36 animate-pulse rounded bg-[#E8ECF0]" />
              </div>
            </div>
            <div className="h-20 animate-pulse rounded-2xl bg-[#E8ECF0]" />
            <div className="h-28 animate-pulse rounded-2xl bg-[#E8ECF0]" />
          </div>
        ) : errorMessage ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
          >
            <p className="font-display text-base font-semibold text-[#991B1B]">
              Không thể tải hồ sơ chi tiết
            </p>
            <p className="mt-1.5 text-sm text-[#7F1D1D]">{errorMessage}</p>
            {memberId ? (
              <button
                type="button"
                onClick={() => void loadMemberDetail(memberId)}
                className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-[#18181B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3F3F46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                Thử lại
              </button>
            ) : null}
          </div>
        ) : detail ? (
          <div className="space-y-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar
                src={detail.avatarUrl}
                fullName={detail.fullName}
                role={detail.role}
                size="lg"
              />
              <div>
                <p className="text-base font-semibold text-[#2563EB]">
                  {detail.roleTitle}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#3F3F46]">
                  {detail.shortBio}
                </p>
              </div>
            </div>

            <section aria-labelledby="detail-skills-heading">
              <h2
                id="detail-skills-heading"
                className="text-xs font-semibold uppercase tracking-wider text-[#475569]"
              >
                Kỹ năng chuyên môn
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {detail.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-[#18181B]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </section>

            {detail.experience ? (
              <section aria-labelledby="detail-exp-heading">
                <div className="flex items-center justify-between gap-2">
                  <h2
                    id="detail-exp-heading"
                    className="text-xs font-semibold uppercase tracking-wider text-[#475569]"
                  >
                    Kinh nghiệm
                  </h2>
                  <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-semibold text-[#18181B]">
                    {detail.experience.years}+ năm
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#3F3F46]">
                  {detail.experience.summary}
                </p>
                {detail.experience.highlights.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {detail.experience.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#3F3F46]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ) : null}

            {detail.featuredProjects && detail.featuredProjects.length > 0 ? (
              <section aria-labelledby="detail-projects-heading">
                <h2
                  id="detail-projects-heading"
                  className="text-xs font-semibold uppercase tracking-wider text-[#475569]"
                >
                  Dự án tiêu biểu
                </h2>
                <div className="mt-3 space-y-3">
                  {detail.featuredProjects.map((project) => (
                    <div
                      key={project.name}
                      className="rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-base font-bold text-[#09090B]">
                            {project.name}
                          </h3>
                          <p className="text-xs font-medium text-[#2563EB]">
                            Vai trò: {project.roleInProject}
                          </p>
                        </div>
                        {project.link ? (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                          >
                            <span>Xem dự án</span>
                            <svg
                              aria-hidden="true"
                              className="h-3.5 w-3.5"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path
                                fillRule="evenodd"
                                d="M4.25 5.5a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75v-4a.75.75 0 0 1 1.5 0v4A2.25 2.25 0 0 1 12.75 17h-8.5A2.25 2.25 0 0 1 2 14.75v-8.5A2.25 2.25 0 0 1 4.25 4h5a.75.75 0 0 1 0 1.5h-5Z"
                                clipRule="evenodd"
                              />
                              <path
                                fillRule="evenodd"
                                d="M6.194 12.753a.75.75 0 0 0 1.06.053L16.5 4.44v2.81a.75.75 0 0 0 1.5 0v-4.5a.75.75 0 0 0-.75-.75h-4.5a.75.75 0 0 0 0 1.5h2.553l-9.056 8.194a.75.75 0 0 0-.053 1.06Z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </a>
                        ) : null}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#3F3F46]">
                        {project.description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            <section
              aria-labelledby="detail-contact-heading"
              className="border-t border-[#E4E4E7] pt-5"
            >
              <h2
                id="detail-contact-heading"
                className="text-xs font-semibold uppercase tracking-wider text-[#475569]"
              >
                Kênh liên hệ
              </h2>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <a
                  href={`mailto:${detail.contacts.email}`}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M3 4a2 2 0 0 0-2 2v1.161l8.441 4.221a1.25 1.25 0 0 0 1.118 0L19 7.162V6a2 2 0 0 0-2-2H3Z" />
                    <path d="m19 8.839-7.77 3.885a2.75 2.75 0 0 1-2.46 0L1 8.839V14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.839Z" />
                  </svg>
                  <span>Email: {detail.contacts.email}</span>
                </a>

                {detail.contacts.linkedinUrl ? (
                  <a
                    href={detail.contacts.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                  >
                    <span>LinkedIn</span>
                  </a>
                ) : null}

                {detail.contacts.githubUrl ? (
                  <a
                    href={detail.contacts.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                  >
                    <span>GitHub</span>
                  </a>
                ) : null}
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </dialog>
  );
}
