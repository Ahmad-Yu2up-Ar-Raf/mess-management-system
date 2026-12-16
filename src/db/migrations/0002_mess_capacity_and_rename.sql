-- Floor: mess capacity rule = "all related rooms full" + rename target-owner dummy records.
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

-- 3) Rename 5 dummy messes (Tower H/G/F/E/D), gated on verified id + current Floor name.
WITH mess_map(id, old_name, new_name) AS (
    VALUES
        (297, 'Floor Cendana',  'Tower H'),
        (298, 'Floor Mahoni',   'Tower G'),
        (299, 'Floor Akasia',   'Tower F'),
        (300, 'Floor Beringin', 'Tower E'),
        (301, 'Floor Meranti',  'Tower D')
)
UPDATE public.mess m
SET name = mm.new_name
FROM mess_map mm
WHERE m.id = mm.id
  AND m.name = mm.old_name
  AND m.user_id = '8dd14601-b837-45a6-b77a-24e2b0f39882'::uuid;

-- 4) Rename 25 dummy rooms (Tower X - Unit 501..505), gated on verified id + current Floor name.
WITH room_map(id, old_name, new_name) AS (
    VALUES
        (309, 'Floor Cendana - Room 01',   'Tower H - Unit 501'),
        (310, 'Floor Cendana - Room 02',   'Tower H - Unit 502'),
        (311, 'Floor Cendana - Room 03',   'Tower H - Unit 503'),
        (312, 'Floor Cendana - Room 04',   'Tower H - Unit 504'),
        (313, 'Floor Cendana - Room 05',   'Tower H - Unit 505'),
        (314, 'Floor Mahoni - Room 01',    'Tower G - Unit 501'),
        (315, 'Floor Mahoni - Room 02',    'Tower G - Unit 502'),
        (316, 'Floor Mahoni - Room 03',    'Tower G - Unit 503'),
        (317, 'Floor Mahoni - Room 04',    'Tower G - Unit 504'),
        (318, 'Floor Mahoni - Room 05',    'Tower G - Unit 505'),
        (319, 'Floor Akasia - Room 01',    'Tower F - Unit 501'),
        (320, 'Floor Akasia - Room 02',    'Tower F - Unit 502'),
        (321, 'Floor Akasia - Room 03',    'Tower F - Unit 503'),
        (322, 'Floor Akasia - Room 04',    'Tower F - Unit 504'),
        (323, 'Floor Akasia - Room 05',    'Tower F - Unit 505'),
        (324, 'Floor Beringin - Room 01',  'Tower E - Unit 501'),
        (325, 'Floor Beringin - Room 02',  'Tower E - Unit 502'),
        (326, 'Floor Beringin - Room 03',  'Tower E - Unit 503'),
        (327, 'Floor Beringin - Room 04',  'Tower E - Unit 504'),
        (328, 'Floor Beringin - Room 05',  'Tower E - Unit 505'),
        (329, 'Floor Meranti - Room 01',   'Tower D - Unit 501'),
        (330, 'Floor Meranti - Room 02',   'Tower D - Unit 502'),
        (331, 'Floor Meranti - Room 03',   'Tower D - Unit 503'),
        (332, 'Floor Meranti - Room 04',   'Tower D - Unit 504'),
        (333, 'Floor Meranti - Room 05',   'Tower D - Unit 505')
)
UPDATE public.rooms r
SET name = rm.new_name
FROM room_map rm
WHERE r.id = rm.id
  AND r.name = rm.old_name
  AND r.user_id = '8dd14601-b837-45a6-b77a-24e2b0f39882'::uuid;
