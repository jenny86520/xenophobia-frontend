"use client";

import type { RaceEventOptions } from "@/types/race-event";
import { bookingText } from "@/utils/race-event";

type ServerOption = RaceEventOptions["servers"][number];

/**
 * The time already booked on the servers (spec race-events「開設表單列出伺服器已排的時段」): without JavaScript
 * every server's list, after hydration only the chosen server's. Which events hold time is the backend's.
 */
export function ServerBookings({
  servers,
  selectedId,
  hydrated,
}: {
  servers: ServerOption[];
  selectedId: string;
  hydrated: boolean;
}) {
  const shown = hydrated ? servers.filter((server) => server.id === selectedId) : servers;
  if (shown.length === 0) return null;
  return (
    <div className="flex flex-col gap-3" data-server-bookings>
      {shown.map((server) => (
        <section key={server.id} aria-labelledby={`bookings-${server.id}`}>
          <h2 id={`bookings-${server.id}`} className="text-caption text-ink-muted">
            {`${server.name} 已排的賽事`}
          </h2>
          {server.bookings.length === 0 ? (
            <p className="mt-1 text-body text-ink-secondary">目前沒有已排的賽事</p>
          ) : (
            <ul className="mt-1 flex flex-col gap-1 text-body text-ink">
              {server.bookings.map((booking) => (
                <li key={booking.eventId}>{bookingText(booking)}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <p className="text-caption text-ink-muted">
        同一台伺服器的兩場賽事之間至少要隔 15 分鐘；正賽的結束時間是估計值。
      </p>
    </div>
  );
}
