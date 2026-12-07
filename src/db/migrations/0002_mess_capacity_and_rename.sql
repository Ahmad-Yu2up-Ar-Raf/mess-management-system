-- DormFlow: mess capacity rule = "all related rooms full" + rename target-owner dummy records.
-- Idempotent; scoped to user_id = 8dd14601-b837-45a6-b77a-24e2b0f39882; run in one transaction.

-- 1) Rewrite mess-capacity trigger functions (all-rooms-full rule).

CREATE OR REPLACE FUNCTION public.update_mess_capacity_status()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    affected_mess_id bigint;
    total_rooms integer;
    full_rooms integer;
BEGIN
    IF TG_OP = 'DELETE' THEN
        affected_mess_id := OLD."mees_id";
    ELSE
        affected_mess_id := NEW."mees_id";
    END IF;

    IF affected_mess_id IS NULL THEN
        RETURN COALESCE(NEW, OLD);
    END IF;

    SELECT count(*) INTO total_rooms
    FROM public.rooms
    WHERE "mees_id" = affected_mess_id;

    SELECT count(*) INTO full_rooms
    FROM public.rooms
    WHERE "mees_id" = affected_mess_id
      AND status_capacity = 'full';

    IF total_rooms > 0 AND total_rooms = full_rooms THEN
        UPDATE public.mess
        SET status_capacity = 'full'::capacity
        WHERE id = affected_mess_id;
    ELSE
        UPDATE public.mess
        SET status_capacity = 'available'::capacity
        WHERE id = affected_mess_id;
    END IF;

    -- Re-evaluate the previous mess when a room moves between messes.
    IF TG_OP = 'UPDATE'
       AND OLD."mees_id" IS DISTINCT FROM NEW."mees_id"
       AND OLD."mees_id" IS NOT NULL THEN
        SELECT count(*) INTO total_rooms
        FROM public.rooms
        WHERE "mees_id" = OLD."mees_id";

        SELECT count(*) INTO full_rooms
        FROM public.rooms
        WHERE "mees_id" = OLD."mees_id"
          AND status_capacity = 'full';

        IF total_rooms > 0 AND total_rooms = full_rooms THEN
            UPDATE public.mess
            SET status_capacity = 'full'::capacity
            WHERE id = OLD."mees_id";
        ELSE
            UPDATE public.mess
            SET status_capacity = 'available'::capacity
            WHERE id = OLD."mees_id";
        END IF;
    END IF;

    RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE OR REPLACE FUNCTION public.update_all_mess_capacity_status()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    total_rooms integer;
    full_rooms integer;
BEGIN
    SELECT count(*) INTO total_rooms
    FROM public.rooms
    WHERE "mees_id" = NEW.id;

    SELECT count(*) INTO full_rooms
    FROM public.rooms
    WHERE "mees_id" = NEW.id
      AND status_capacity = 'full';

    IF total_rooms > 0 AND total_rooms = full_rooms THEN
        NEW.status_capacity := 'full'::capacity;
    ELSE
        NEW.status_capacity := 'available'::capacity;
    END IF;

    RETURN NEW;
END;
$$;

-- 2) Backfill mess status_capacity under the new rule (idempotent no-op today).
UPDATE public.mess m
SET status_capacity = CASE
    WHEN NOT EXISTS (SELECT 1 FROM public.rooms r WHERE r."mees_id" = m.id)
         OR EXISTS (SELECT 1 FROM public.rooms r WHERE r."mees_id" = m.id AND r.status_capacity <> 'full')
    THEN 'available'::capacity
    ELSE 'full'::capacity
END
WHERE m.user_id = '8dd14601-b837-45a6-b77a-24e2b0f39882'::uuid;

-- 3) Rename 5 dummy messes (Tower H/G/F/E/D), gated on verified id + current DormFlow name.
WITH mess_map(id, old_name, new_name) AS (
    VALUES
        (297, 'DormFlow Cendana',  'Tower H'),
        (298, 'DormFlow Mahoni',   'Tower G'),
        (299, 'DormFlow Akasia',   'Tower F'),
        (300, 'DormFlow Beringin', 'Tower E'),
        (301, 'DormFlow Meranti',  'Tower D')
)
UPDATE public.mess m
SET name = mm.new_name
FROM mess_map mm
WHERE m.id = mm.id
  AND m.name = mm.old_name
  AND m.user_id = '8dd14601-b837-45a6-b77a-24e2b0f39882'::uuid;

-- 4) Rename 25 dummy rooms (Tower X - Unit 501..505), gated on verified id + current DormFlow name.
WITH room_map(id, old_name, new_name) AS (
    VALUES
        (309, 'DormFlow Cendana - Room 01',   'Tower H - Unit 501'),
        (310, 'DormFlow Cendana - Room 02',   'Tower H - Unit 502'),
        (311, 'DormFlow Cendana - Room 03',   'Tower H - Unit 503'),
        (312, 'DormFlow Cendana - Room 04',   'Tower H - Unit 504'),
        (313, 'DormFlow Cendana - Room 05',   'Tower H - Unit 505'),
        (314, 'DormFlow Mahoni - Room 01',    'Tower G - Unit 501'),
        (315, 'DormFlow Mahoni - Room 02',    'Tower G - Unit 502'),
        (316, 'DormFlow Mahoni - Room 03',    'Tower G - Unit 503'),
        (317, 'DormFlow Mahoni - Room 04',    'Tower G - Unit 504'),
        (318, 'DormFlow Mahoni - Room 05',    'Tower G - Unit 505'),
        (319, 'DormFlow Akasia - Room 01',    'Tower F - Unit 501'),
        (320, 'DormFlow Akasia - Room 02',    'Tower F - Unit 502'),
        (321, 'DormFlow Akasia - Room 03',    'Tower F - Unit 503'),
        (322, 'DormFlow Akasia - Room 04',    'Tower F - Unit 504'),
        (323, 'DormFlow Akasia - Room 05',    'Tower F - Unit 505'),
        (324, 'DormFlow Beringin - Room 01',  'Tower E - Unit 501'),
        (325, 'DormFlow Beringin - Room 02',  'Tower E - Unit 502'),
        (326, 'DormFlow Beringin - Room 03',  'Tower E - Unit 503'),
        (327, 'DormFlow Beringin - Room 04',  'Tower E - Unit 504'),
        (328, 'DormFlow Beringin - Room 05',  'Tower E - Unit 505'),
        (329, 'DormFlow Meranti - Room 01',   'Tower D - Unit 501'),
        (330, 'DormFlow Meranti - Room 02',   'Tower D - Unit 502'),
        (331, 'DormFlow Meranti - Room 03',   'Tower D - Unit 503'),
        (332, 'DormFlow Meranti - Room 04',   'Tower D - Unit 504'),
        (333, 'DormFlow Meranti - Room 05',   'Tower D - Unit 505')
)
UPDATE public.rooms r
SET name = rm.new_name
FROM room_map rm
WHERE r.id = rm.id
  AND r.name = rm.old_name
  AND r.user_id = '8dd14601-b837-45a6-b77a-24e2b0f39882'::uuid;
