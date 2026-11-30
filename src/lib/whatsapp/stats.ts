import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";

/** Indicateurs du tableau de bord, calculés en SQL sur une période (en jours). */
export async function getInboxStats(days = 30) {
  const since = sql`now() - make_interval(days => ${days})`;
  const [row] = await db.execute<{
    conversations: number;
    conversations_period: number;
    contacts: number;
    new_leads: number;
    active: number;
    handoff: number;
    human: number;
    closed: number;
    handed_off_period: number;
    ai_replies: number;
    human_replies: number;
    inbound: number;
    avg_ai_latency: number | null;
    avg_first_human_minutes: number | null;
    flagged: number;
    avg_rating: number | null;
    rated: number;
  }>(sql`
    select
      (select count(*) from conversations)::int as conversations,
      (select count(*) from conversations where created_at > ${since})::int as conversations_period,
      (select count(*) from wa_contacts)::int as contacts,
      (select count(*) from leads where created_at > ${since})::int as new_leads,
      (select count(*) from conversations where status = 'ACTIVE')::int as active,
      (select count(*) from conversations where status = 'HANDOFF')::int as handoff,
      (select count(*) from conversations where status = 'HUMAN')::int as human,
      (select count(*) from conversations where status = 'CLOSED')::int as closed,
      (select count(*) from conversations where handoff_at > ${since})::int as handed_off_period,
      (select count(*) from messages where sender = 'AI' and created_at > ${since})::int as ai_replies,
      (select count(*) from messages where sender = 'HUMAN' and created_at > ${since})::int as human_replies,
      (select count(*) from messages where sender = 'CUSTOMER' and created_at > ${since})::int as inbound,
      (select avg(latency_ms)::float from messages where sender = 'AI' and latency_ms is not null and created_at > ${since}) as avg_ai_latency,
      (select avg(extract(epoch from (first_human_reply_at - handoff_at)) / 60)::float from conversations where handoff_at > ${since} and first_human_reply_at > handoff_at) as avg_first_human_minutes,
      (select count(*) from messages where flagged and created_at > ${since})::int as flagged,
      (select avg(rating)::float from conversations where rating is not null and updated_at > ${since}) as avg_rating,
      (select count(*) from conversations where rating is not null and updated_at > ${since})::int as rated
  `);
  const resolvedByAi = row.conversations_period ? Math.max(0, 1 - row.handed_off_period / row.conversations_period) : null;
  return { ...row, resolvedByAi, days };
}

export async function getHandoffReasons(days = 30) {
  return db.execute<{ category: string; value: number }>(sql`
    select handoff_category as category, count(*)::int as value
    from conversations where handoff_at > now() - make_interval(days => ${days}) and handoff_category <> ''
    group by 1 order by 2 desc`);
}

export async function getDailyVolume(days = 14) {
  return db.execute<{ day: string; inbound: number; ai: number; human: number }>(sql`
    select to_char(d, 'YYYY-MM-DD') as day,
      (select count(*) from messages where sender = 'CUSTOMER' and (created_at at time zone 'Africa/Kinshasa') >= d and (created_at at time zone 'Africa/Kinshasa') < d + interval '1 day')::int as inbound,
      (select count(*) from messages where sender = 'AI' and (created_at at time zone 'Africa/Kinshasa') >= d and (created_at at time zone 'Africa/Kinshasa') < d + interval '1 day')::int as ai,
      (select count(*) from messages where sender = 'HUMAN' and (created_at at time zone 'Africa/Kinshasa') >= d and (created_at at time zone 'Africa/Kinshasa') < d + interval '1 day')::int as human
    from generate_series(date_trunc('day', now() at time zone 'Africa/Kinshasa') - make_interval(days => ${days - 1}), date_trunc('day', now() at time zone 'Africa/Kinshasa'), interval '1 day') d
    order by d`);
}

/** Performance individuelle des collaborateurs sur la période. */
export async function getTeamPerformance(days = 30) {
  return db.execute<{ id: string; name: string; role: string; assigned_open: number; handled: number; replies: number; closed: number; avg_first_reply_minutes: number | null; avg_rating: number | null }>(sql`
    select u.id, u.name, u.role,
      (select count(*) from conversations c where c.assigned_to_id = u.id and c.status <> 'CLOSED')::int as assigned_open,
      (select count(distinct m.conversation_id) from messages m where m.author_id = u.id and m.sender = 'HUMAN' and m.created_at > now() - make_interval(days => ${days}))::int as handled,
      (select count(*) from messages m where m.author_id = u.id and m.sender = 'HUMAN' and m.created_at > now() - make_interval(days => ${days}))::int as replies,
      (select count(*) from conversations c where c.assigned_to_id = u.id and c.status = 'CLOSED' and c.closed_at > now() - make_interval(days => ${days}))::int as closed,
      (select avg(extract(epoch from (c.first_human_reply_at - coalesce(c.handoff_at, c.human_taken_at))) / 60)::float from conversations c where c.assigned_to_id = u.id and c.first_human_reply_at is not null and c.first_human_reply_at > coalesce(c.handoff_at, c.human_taken_at) and c.first_human_reply_at > now() - make_interval(days => ${days})) as avg_first_reply_minutes,
      (select avg(c.rating)::float from conversations c where c.assigned_to_id = u.id and c.rating is not null) as avg_rating
    from users u where u.active order by u.name`);
}
