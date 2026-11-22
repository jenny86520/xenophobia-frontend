"use client";

import { useActionState } from "react";
import { FormMessage, SelectField, SubmitButton } from "@/components/member/form-controls";
import type { MatchActionState } from "@/types/match";
import type { QueuePerson } from "@/types/queue";

/**
 * The leader invites a friend into the party (`invite` is `inviteToQueuePartyAction`, passed in by
 * the page). The friends are the backend's invitable ones: active, Steam linked, in no party.
 */
export function QueueInviteForm({
  invite,
  friends,
}: {
  invite: (state: MatchActionState, form: FormData) => Promise<MatchActionState>;
  friends: QueuePerson[];
}) {
  const [state, action, pending] = useActionState<MatchActionState, FormData>(invite, {});
  return (
    <form action={action} className="flex max-w-sm flex-col gap-4">
      <SelectField
        id="queue-invite"
        name="memberId"
        label="邀請好友"
        required
        placeholder="請選擇好友"
        options={friends.map((f) => ({ value: f.memberId, label: f.nickname }))}
        error={state.fields?.memberId}
      />
      <SubmitButton pending={pending} className="self-start">
        送出邀請
      </SubmitButton>
      <FormMessage state={state.fields?.memberId ? {} : state} />
    </form>
  );
}
