import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialBlackPearlSchema20261206153000 implements MigrationInterface {
  name = 'InitialBlackPearlSchema20261206153000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TYPE "gender" AS ENUM ('male', 'female')`);
    await queryRunner.query(`CREATE TYPE "thesaurusRelationType" AS ENUM (
      'synonym', 'antonym', 'hypernym', 'hyponym', 'partMeronym',
      'memberMeronym', 'substanceMeronym', 'partHolonym', 'memberHolonym',
      'substanceHolonym', 'troponym', 'causeOf', 'entails', 'seeAlso'
    )`);
    await queryRunner.query(
      `CREATE TYPE "cefrLevel" AS ENUM ('a1', 'a2', 'b1', 'b2', 'c1', 'c2')`,
    );
    await queryRunner.query(
      `CREATE TYPE "learningStatus" AS ENUM ('new', 'learning', 'mastered')`,
    );

    const tables = [
      `CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        username varchar(64) NOT NULL UNIQUE,
        first_name varchar(32) NOT NULL,
        last_name varchar(32) NOT NULL,
        profile_image varchar(256),
        gender "gender" NOT NULL,
        birth_date date NOT NULL,
        password varchar(128) NOT NULL,
        phone_number varchar(32) NOT NULL
      )`,
      `CREATE TABLE permissions (
        id SERIAL PRIMARY KEY,
        resource varchar(32) NOT NULL,
        action varchar(32) NOT NULL,
        description varchar
      )`,
      `CREATE TABLE roles (
        id SERIAL PRIMARY KEY,
        title varchar(128) NOT NULL UNIQUE,
        description varchar
      )`,
      `CREATE TABLE role_permissions (
        role_id int NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
        permission_id int NOT NULL REFERENCES permissions(id) ON DELETE RESTRICT,
        PRIMARY KEY (role_id, permission_id)
      )`,
      `CREATE TABLE user_permissions (
        user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        permission_id int NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
        is_allowed boolean NOT NULL,
        PRIMARY KEY (user_id, permission_id)
      )`,
      `CREATE TABLE user_roles (
        user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        role_id int NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
        PRIMARY KEY (user_id, role_id)
      )`,
      `CREATE TABLE languages (
        id SERIAL PRIMARY KEY,
        title varchar(64) NOT NULL UNIQUE,
        native_title varchar(64) NOT NULL UNIQUE,
        short_code varchar(8) NOT NULL UNIQUE,
        is_rtl boolean NOT NULL DEFAULT false
      )`,
      `CREATE TABLE parts_of_speech (
        id SERIAL PRIMARY KEY,
        language_id int NOT NULL REFERENCES languages(id),
        title varchar(64) NOT NULL,
        short_title varchar(16),
        description text,
        position int NOT NULL DEFAULT 1,
        CONSTRAINT uq_parts_of_speech_language_title UNIQUE (language_id, title)
      )`,
      `CREATE TABLE relation_rules (
        id SERIAL PRIMARY KEY,
        language_id int NOT NULL REFERENCES languages(id),
        source_part_of_speech_id int NOT NULL REFERENCES parts_of_speech(id),
        target_part_of_speech_id int NOT NULL REFERENCES parts_of_speech(id),
        relation_type "thesaurusRelationType" NOT NULL
      )`,
      `CREATE TABLE pronunciation_categories (
        id SERIAL PRIMARY KEY,
        language_id int NOT NULL REFERENCES languages(id),
        title varchar(128) NOT NULL,
        description varchar,
        position int NOT NULL DEFAULT 1,
        CONSTRAINT uq_pronunciation_categories_language_title UNIQUE (language_id, title)
      )`,
      `CREATE TABLE property_categories (
        id SERIAL PRIMARY KEY,
        language_id int NOT NULL REFERENCES languages(id),
        title varchar(64) NOT NULL,
        description text,
        is_mutually_exclusive boolean NOT NULL DEFAULT false,
        position int NOT NULL DEFAULT 1,
        CONSTRAINT uq_property_categories_language_title UNIQUE (language_id, title)
      )`,
      `CREATE TABLE pos_property_categories (
        part_of_speech_id int NOT NULL REFERENCES parts_of_speech(id),
        property_category_id int NOT NULL REFERENCES property_categories(id),
        PRIMARY KEY (part_of_speech_id, property_category_id)
      )`,
      `CREATE TABLE properties (
        id SERIAL PRIMARY KEY,
        "categoryId" int NOT NULL REFERENCES property_categories(id),
        value varchar(64) NOT NULL,
        description text,
        position int NOT NULL DEFAULT 1
      )`,
      `CREATE TABLE domains (
        id SERIAL PRIMARY KEY,
        language_id int NOT NULL REFERENCES languages(id),
        parent_id int REFERENCES domains(id),
        title varchar(128) NOT NULL,
        description text,
        position int NOT NULL DEFAULT 1,
        CONSTRAINT ck_domains_parent_not_self CHECK (parent_id IS NULL OR parent_id <> id)
      )`,
      `CREATE TABLE dictionaries (
        id SERIAL PRIMARY KEY,
        title varchar(128) NOT NULL,
        description varchar,
        source_language_id int NOT NULL REFERENCES languages(id),
        target_language_id int NOT NULL REFERENCES languages(id),
        word_count int NOT NULL DEFAULT 0,
        is_active boolean NOT NULL DEFAULT false
      )`,
      `CREATE TABLE words (
        id SERIAL PRIMARY KEY,
        dictionary_id int NOT NULL REFERENCES dictionaries(id),
        part_of_speech_id int NOT NULL REFERENCES parts_of_speech(id),
        value varchar(128) NOT NULL,
        normalized_value varchar(128) NOT NULL
      )`,
      `CREATE TABLE pronunciations (
        id SERIAL PRIMARY KEY,
        word_id int NOT NULL REFERENCES words(id),
        category_id int NOT NULL REFERENCES pronunciation_categories(id),
        value varchar(128) NOT NULL,
        audio varchar(256)
      )`,
      `CREATE TABLE meanings (
        id SERIAL PRIMARY KEY,
        word_id int NOT NULL REFERENCES words(id),
        short_value varchar(128),
        value varchar NOT NULL,
        normalized_value varchar,
        notes text,
        cefr_level "cefrLevel",
        position int NOT NULL DEFAULT 1
      )`,
      `CREATE TABLE examples (
        id SERIAL PRIMARY KEY,
        meaning_id int NOT NULL REFERENCES meanings(id),
        value text NOT NULL,
        usage varchar NOT NULL
      )`,
      `CREATE TABLE meaning_domains (
        meaning_id int NOT NULL REFERENCES meanings(id),
        domain_id int NOT NULL REFERENCES domains(id),
        PRIMARY KEY (meaning_id, domain_id)
      )`,
      `CREATE TABLE meaning_properties (
        meaning_id int NOT NULL REFERENCES meanings(id),
        property_id int NOT NULL REFERENCES properties(id),
        PRIMARY KEY (meaning_id, property_id)
      )`,
      `CREATE TABLE meaning_relations (
        source_meaning_id int NOT NULL REFERENCES meanings(id),
        target_meaning_id int NOT NULL REFERENCES meanings(id),
        relation_type "thesaurusRelationType" NOT NULL,
        PRIMARY KEY (source_meaning_id, target_meaning_id, relation_type),
        CONSTRAINT ck_meaning_relations_not_self CHECK (source_meaning_id <> target_meaning_id)
      )`,
      `CREATE TABLE translations (
        id SERIAL PRIMARY KEY,
        dictionary_id int NOT NULL REFERENCES dictionaries(id),
        word_id int NOT NULL REFERENCES words(id),
        meaning_id int NOT NULL REFERENCES meanings(id),
        value varchar(512) NOT NULL,
        normalized_value varchar(512) NOT NULL,
        notes text,
        position int NOT NULL DEFAULT 1
      )`,
      `CREATE TABLE collocations (
        id SERIAL PRIMARY KEY,
        meaning_id int NOT NULL REFERENCES meanings(id),
        value varchar(256) NOT NULL,
        normalized_value varchar(256) NOT NULL,
        notes text,
        position int NOT NULL DEFAULT 1
      )`,
      `CREATE TABLE user_word_progress (
        user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        word_id int NOT NULL REFERENCES words(id),
        status "learningStatus" NOT NULL DEFAULT 'new',
        PRIMARY KEY (user_id, word_id)
      )`,
      `CREATE TABLE word_list_categories (
        id SERIAL PRIMARY KEY,
        user_id int NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        dictionary_id int NOT NULL REFERENCES dictionaries(id),
        parent_id int REFERENCES word_list_categories(id),
        title varchar(128) NOT NULL,
        description text,
        list_count int NOT NULL DEFAULT 0,
        word_count int NOT NULL DEFAULT 0,
        position int NOT NULL DEFAULT 1,
        CONSTRAINT ck_word_list_categories_parent_not_self CHECK (parent_id IS NULL OR parent_id <> id)
      )`,
      `CREATE TABLE word_lists (
        id SERIAL PRIMARY KEY,
        category_id int NOT NULL REFERENCES word_list_categories(id),
        title varchar(128) NOT NULL,
        description text,
        word_count int NOT NULL DEFAULT 0,
        position int NOT NULL DEFAULT 1
      )`,
      `CREATE TABLE word_list_items (
        word_list_id int NOT NULL REFERENCES word_lists(id) ON DELETE CASCADE,
        word_id int NOT NULL REFERENCES words(id),
        position int NOT NULL DEFAULT 1,
        PRIMARY KEY (word_list_id, word_id)
      )`,
    ];

    for (const table of tables) {
      await queryRunner.query(table);
    }

    const [{ server_version_num: serverVersion }] = await queryRunner.query(
      `SELECT current_setting('server_version_num')::int AS server_version_num`,
    );
    if (serverVersion >= 150000) {
      await queryRunner.query(
        `CREATE UNIQUE INDEX uq_domains_language_parent_title
        ON domains (language_id, parent_id, title) NULLS NOT DISTINCT`,
      );
    } else {
      await queryRunner.query(
        `CREATE UNIQUE INDEX uq_domains_language_parent_title
        ON domains (language_id, COALESCE(parent_id, 0), title)`,
      );
    }

    const functions = [
      `CREATE FUNCTION prevent_domain_cycle() RETURNS trigger AS $$
      DECLARE has_cycle boolean;
      BEGIN
        IF NEW.parent_id IS NULL THEN RETURN NEW; END IF;
        WITH RECURSIVE ancestors(id, parent_id) AS (
          SELECT id, parent_id FROM domains WHERE id = NEW.parent_id
          UNION ALL
          SELECT d.id, d.parent_id FROM domains d
          JOIN ancestors a ON d.id = a.parent_id
        )
        SELECT EXISTS(SELECT 1 FROM ancestors WHERE id = NEW.id) INTO has_cycle;
        IF has_cycle THEN RAISE EXCEPTION 'Domain parent cycle is not allowed'; END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_relation_rule_language() RETURNS trigger AS $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM parts_of_speech source_pos, parts_of_speech target_pos
          WHERE source_pos.id = NEW.source_part_of_speech_id
            AND target_pos.id = NEW.target_part_of_speech_id
            AND source_pos.language_id = NEW.language_id
            AND target_pos.language_id = NEW.language_id
        ) THEN
          RAISE EXCEPTION 'Relation rule parts of speech must match its language';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION prevent_used_relation_rule_change() RETURNS trigger AS $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM meaning_relations relation
          JOIN meanings source_meaning ON source_meaning.id = relation.source_meaning_id
          JOIN words source_word ON source_word.id = source_meaning.word_id
          JOIN meanings target_meaning ON target_meaning.id = relation.target_meaning_id
          JOIN words target_word ON target_word.id = target_meaning.word_id
          JOIN dictionaries dictionary ON dictionary.id = source_word.dictionary_id
          WHERE relation.relation_type = OLD.relation_type
            AND source_word.part_of_speech_id = OLD.source_part_of_speech_id
            AND target_word.part_of_speech_id = OLD.target_part_of_speech_id
            AND source_word.dictionary_id = target_word.dictionary_id
            AND dictionary.source_language_id = OLD.language_id
        ) THEN
          RAISE EXCEPTION 'Relation rule is used by existing meaning relations';
        END IF;
        IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_pos_property_category_language() RETURNS trigger AS $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM parts_of_speech p, property_categories c
          WHERE p.id = NEW.part_of_speech_id
            AND c.id = NEW.property_category_id
            AND p.language_id = c.language_id
        ) THEN
          RAISE EXCEPTION 'Part of speech and property category languages must match';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_word_language() RETURNS trigger AS $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM dictionaries d, parts_of_speech p
          WHERE d.id = NEW.dictionary_id
            AND p.id = NEW.part_of_speech_id
            AND d.source_language_id = p.language_id
        ) THEN
          RAISE EXCEPTION 'Word part of speech must use the dictionary source language';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_pronunciation_language() RETURNS trigger AS $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM words w
          JOIN dictionaries d ON d.id = w.dictionary_id
          JOIN pronunciation_categories c ON c.id = NEW.category_id
          WHERE w.id = NEW.word_id AND c.language_id = d.source_language_id
        ) THEN
          RAISE EXCEPTION 'Pronunciation category must match the word language';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_meaning_relation() RETURNS trigger AS $$
      DECLARE source_dictionary_id int;
      target_dictionary_id int;
      source_pos_id int;
      target_pos_id int;
      source_language_id int;
      BEGIN
        IF NEW.source_meaning_id = NEW.target_meaning_id THEN
          RAISE EXCEPTION 'A meaning cannot be related to itself';
        END IF;
        SELECT w.dictionary_id, w.part_of_speech_id, d.source_language_id
          INTO source_dictionary_id, source_pos_id, source_language_id
          FROM meanings m JOIN words w ON w.id = m.word_id
          JOIN dictionaries d ON d.id = w.dictionary_id
          WHERE m.id = NEW.source_meaning_id;
        SELECT w.dictionary_id, w.part_of_speech_id
          INTO target_dictionary_id, target_pos_id
          FROM meanings m JOIN words w ON w.id = m.word_id
          WHERE m.id = NEW.target_meaning_id;
        IF source_dictionary_id IS NULL OR source_dictionary_id <> target_dictionary_id THEN
          RAISE EXCEPTION 'Related meanings must belong to the same dictionary';
        END IF;
        IF NOT EXISTS (
          SELECT 1 FROM relation_rules r
          WHERE r.language_id = source_language_id
            AND r.source_part_of_speech_id = source_pos_id
            AND r.target_part_of_speech_id = target_pos_id
            AND r.relation_type = NEW.relation_type
        ) THEN
          RAISE EXCEPTION 'Relation type is not allowed for these parts of speech';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_meaning_property() RETURNS trigger AS $$
      DECLARE category_id int;
      property_language_id int;
      meaning_language_id int;
      meaning_part_of_speech_id int;
      exclusive_category boolean;
      BEGIN
        SELECT p."categoryId", c.language_id, c.is_mutually_exclusive
          INTO category_id, property_language_id, exclusive_category
          FROM properties p JOIN property_categories c ON c.id = p."categoryId"
          WHERE p.id = NEW.property_id;
        SELECT d.source_language_id, w.part_of_speech_id
          INTO meaning_language_id, meaning_part_of_speech_id
          FROM meanings m JOIN words w ON w.id = m.word_id
          JOIN dictionaries d ON d.id = w.dictionary_id
          WHERE m.id = NEW.meaning_id;
        IF property_language_id IS NULL
          OR property_language_id <> meaning_language_id
          OR NOT EXISTS (
            SELECT 1 FROM pos_property_categories ppc
            WHERE ppc.part_of_speech_id = meaning_part_of_speech_id
              AND ppc.property_category_id = category_id
          ) THEN
          RAISE EXCEPTION 'Property category is not valid for this meaning';
        END IF;
        IF exclusive_category AND EXISTS (
          SELECT 1 FROM meaning_properties mp
          JOIN properties p ON p.id = mp.property_id
          WHERE mp.meaning_id = NEW.meaning_id
            AND mp.property_id <> NEW.property_id
            AND p."categoryId" = category_id
        ) THEN
          RAISE EXCEPTION 'Only one property from this category is allowed for a meaning';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION prevent_invalid_exclusive_category_update() RETURNS trigger AS $$
      BEGIN
        IF NEW.is_mutually_exclusive AND EXISTS (
          SELECT 1 FROM meaning_properties mp
          JOIN properties property ON property.id = mp.property_id
          WHERE property."categoryId" = NEW.id
          GROUP BY mp.meaning_id
          HAVING COUNT(DISTINCT mp.property_id) > 1
        ) THEN
          RAISE EXCEPTION 'Existing meanings contain multiple values from this exclusive category';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_meaning_domain_language() RETURNS trigger AS $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM meanings m
          JOIN words w ON w.id = m.word_id
          JOIN dictionaries d ON d.id = w.dictionary_id
          JOIN domains domain_row ON domain_row.id = NEW.domain_id
          WHERE m.id = NEW.meaning_id
            AND domain_row.language_id = d.source_language_id
        ) THEN
          RAISE EXCEPTION 'Domain language must match the meaning word language';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_translation_links() RETURNS trigger AS $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM words w JOIN meanings m ON m.id = NEW.meaning_id
          WHERE w.id = NEW.word_id
            AND w.dictionary_id = NEW.dictionary_id
            AND m.word_id = NEW.word_id
        ) THEN
          RAISE EXCEPTION 'Translation dictionary, word and meaning must match';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_word_list_category() RETURNS trigger AS $$
      DECLARE parent_user_id int;
      has_cycle boolean;
      BEGIN
        IF NEW.parent_id IS NOT NULL THEN
          SELECT user_id INTO parent_user_id
          FROM word_list_categories WHERE id = NEW.parent_id;
          IF parent_user_id IS NULL OR parent_user_id <> NEW.user_id THEN
            RAISE EXCEPTION 'Parent category must belong to the same user';
          END IF;
          WITH RECURSIVE ancestors(id, parent_id) AS (
            SELECT id, parent_id FROM word_list_categories WHERE id = NEW.parent_id
            UNION ALL
            SELECT c.id, c.parent_id FROM word_list_categories c
            JOIN ancestors a ON c.id = a.parent_id
          )
          SELECT EXISTS(SELECT 1 FROM ancestors WHERE id = NEW.id) INTO has_cycle;
          IF has_cycle THEN RAISE EXCEPTION 'Word list category parent cycle is not allowed'; END IF;
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_word_list_item_dictionary() RETURNS trigger AS $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM word_lists l
          JOIN word_list_categories c ON c.id = l.category_id
          JOIN words w ON w.id = NEW.word_id
          WHERE l.id = NEW.word_list_id AND w.dictionary_id = c.dictionary_id
        ) THEN
          RAISE EXCEPTION 'Word and word list must belong to the same dictionary';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_word_list_category_change() RETURNS trigger AS $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM word_list_items item
          JOIN words word ON word.id = item.word_id
          JOIN word_list_categories category ON category.id = NEW.category_id
          WHERE item.word_list_id = NEW.id
            AND word.dictionary_id <> category.dictionary_id
        ) THEN
          RAISE EXCEPTION 'New category dictionary conflicts with existing list words';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_dictionary_source_language_change() RETURNS trigger AS $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM words w
          JOIN parts_of_speech p ON p.id = w.part_of_speech_id
          WHERE w.dictionary_id = NEW.id
            AND p.language_id <> NEW.source_language_id
        ) OR EXISTS (
          SELECT 1 FROM pronunciations pronunciation
          JOIN words w ON w.id = pronunciation.word_id
          JOIN pronunciation_categories category ON category.id = pronunciation.category_id
          WHERE w.dictionary_id = NEW.id
            AND category.language_id <> NEW.source_language_id
        ) OR EXISTS (
          SELECT 1 FROM meanings m
          JOIN words w ON w.id = m.word_id
          JOIN meaning_domains md ON md.meaning_id = m.id
          JOIN domains domain_row ON domain_row.id = md.domain_id
          WHERE w.dictionary_id = NEW.id
            AND domain_row.language_id <> NEW.source_language_id
        ) OR EXISTS (
          SELECT 1 FROM meanings m
          JOIN words w ON w.id = m.word_id
          JOIN meaning_properties mp ON mp.meaning_id = m.id
          JOIN properties property ON property.id = mp.property_id
          JOIN property_categories category ON category.id = property."categoryId"
          WHERE w.dictionary_id = NEW.id
            AND category.language_id <> NEW.source_language_id
        ) OR EXISTS (
          SELECT 1 FROM meaning_relations mr
          JOIN meanings source_meaning ON source_meaning.id = mr.source_meaning_id
          JOIN words source_word ON source_word.id = source_meaning.word_id
          JOIN meanings target_meaning ON target_meaning.id = mr.target_meaning_id
          JOIN words target_word ON target_word.id = target_meaning.word_id
          JOIN parts_of_speech source_pos ON source_pos.id = source_word.part_of_speech_id
          JOIN parts_of_speech target_pos ON target_pos.id = target_word.part_of_speech_id
          WHERE source_word.dictionary_id = NEW.id
            AND NOT EXISTS (
              SELECT 1 FROM relation_rules rule
              WHERE rule.language_id = NEW.source_language_id
                AND rule.source_part_of_speech_id = source_pos.id
                AND rule.target_part_of_speech_id = target_pos.id
                AND rule.relation_type = mr.relation_type
            )
        ) THEN
          RAISE EXCEPTION 'Dictionary source language conflicts with existing related data';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_part_of_speech_language_change() RETURNS trigger AS $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM words w
          JOIN dictionaries d ON d.id = w.dictionary_id
          WHERE w.part_of_speech_id = NEW.id
            AND d.source_language_id <> NEW.language_id
        ) OR EXISTS (
          SELECT 1 FROM relation_rules rule
          JOIN parts_of_speech other_pos
            ON other_pos.id = CASE
              WHEN rule.source_part_of_speech_id = NEW.id
              THEN rule.target_part_of_speech_id
              ELSE rule.source_part_of_speech_id
            END
          WHERE (rule.source_part_of_speech_id = NEW.id
              OR rule.target_part_of_speech_id = NEW.id)
            AND (rule.language_id <> NEW.language_id
              OR other_pos.language_id <> NEW.language_id)
        ) OR EXISTS (
          SELECT 1 FROM pos_property_categories link
          JOIN property_categories category
            ON category.id = link.property_category_id
          WHERE link.part_of_speech_id = NEW.id
            AND category.language_id <> NEW.language_id
        ) THEN
          RAISE EXCEPTION 'Part of speech language conflicts with existing related data';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_property_category_language_change() RETURNS trigger AS $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM pos_property_categories link
          JOIN parts_of_speech p ON p.id = link.part_of_speech_id
          WHERE link.property_category_id = NEW.id
            AND p.language_id <> NEW.language_id
        ) OR EXISTS (
          SELECT 1 FROM properties property
          JOIN meaning_properties mp ON mp.property_id = property.id
          JOIN meanings m ON m.id = mp.meaning_id
          JOIN words w ON w.id = m.word_id
          JOIN dictionaries d ON d.id = w.dictionary_id
          WHERE property."categoryId" = NEW.id
            AND d.source_language_id <> NEW.language_id
        ) THEN
          RAISE EXCEPTION 'Property category language conflicts with existing related data';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_pronunciation_category_language_change() RETURNS trigger AS $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM pronunciations pronunciation
          JOIN words w ON w.id = pronunciation.word_id
          JOIN dictionaries d ON d.id = w.dictionary_id
          WHERE pronunciation.category_id = NEW.id
            AND d.source_language_id <> NEW.language_id
        ) THEN
          RAISE EXCEPTION 'Pronunciation category language conflicts with existing words';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_domain_language_change() RETURNS trigger AS $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM meaning_domains md
          JOIN meanings m ON m.id = md.meaning_id
          JOIN words w ON w.id = m.word_id
          JOIN dictionaries d ON d.id = w.dictionary_id
          WHERE md.domain_id = NEW.id
            AND d.source_language_id <> NEW.language_id
        ) THEN
          RAISE EXCEPTION 'Domain language conflicts with existing meanings';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION validate_word_list_category_dictionary_change() RETURNS trigger AS $$
      BEGIN
        IF EXISTS (
          SELECT 1 FROM word_lists list
          JOIN word_list_items item ON item.word_list_id = list.id
          JOIN words w ON w.id = item.word_id
          WHERE list.category_id = NEW.id
            AND w.dictionary_id <> NEW.dictionary_id
        ) THEN
          RAISE EXCEPTION 'Category dictionary conflicts with existing list words';
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION update_dictionary_word_count() RETURNS trigger AS $$
      BEGIN
        IF TG_OP = 'INSERT' THEN
          UPDATE dictionaries SET word_count = word_count + 1 WHERE id = NEW.dictionary_id;
          RETURN NEW;
        ELSIF TG_OP = 'DELETE' THEN
          UPDATE dictionaries SET word_count = word_count - 1 WHERE id = OLD.dictionary_id;
          RETURN OLD;
        ELSIF OLD.dictionary_id <> NEW.dictionary_id THEN
          UPDATE dictionaries SET word_count = word_count - 1 WHERE id = OLD.dictionary_id;
          UPDATE dictionaries SET word_count = word_count + 1 WHERE id = NEW.dictionary_id;
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION update_word_list_counts() RETURNS trigger AS $$
      DECLARE old_category_id int;
      new_category_id int;
      BEGIN
        IF TG_OP IN ('UPDATE', 'DELETE') THEN
          UPDATE word_lists SET word_count = word_count - 1 WHERE id = OLD.word_list_id;
          SELECT category_id INTO old_category_id FROM word_lists WHERE id = OLD.word_list_id;
          IF old_category_id IS NOT NULL THEN
            UPDATE word_list_categories SET word_count = word_count - 1 WHERE id = old_category_id;
          END IF;
        END IF;
        IF TG_OP IN ('INSERT', 'UPDATE') THEN
          UPDATE word_lists SET word_count = word_count + 1 WHERE id = NEW.word_list_id;
          SELECT category_id INTO new_category_id FROM word_lists WHERE id = NEW.word_list_id;
          IF new_category_id IS NOT NULL THEN
            UPDATE word_list_categories SET word_count = word_count + 1 WHERE id = new_category_id;
          END IF;
        END IF;
        IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
      `CREATE FUNCTION update_word_list_category_counts() RETURNS trigger AS $$
      BEGIN
        IF TG_OP = 'INSERT' THEN
          UPDATE word_list_categories SET list_count = list_count + 1 WHERE id = NEW.category_id;
          RETURN NEW;
        ELSIF TG_OP = 'DELETE' THEN
          UPDATE word_list_categories SET list_count = list_count - 1 WHERE id = OLD.category_id;
          RETURN OLD;
        ELSIF OLD.category_id <> NEW.category_id THEN
          UPDATE word_list_categories SET list_count = list_count - 1, word_count = word_count - OLD.word_count
          WHERE id = OLD.category_id;
          UPDATE word_list_categories SET list_count = list_count + 1, word_count = word_count + NEW.word_count
          WHERE id = NEW.category_id;
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql`,
    ];
    for (const statement of functions) {
      await queryRunner.query(statement);
    }

    const triggers = [
      `CREATE TRIGGER trg_domains_no_cycle BEFORE INSERT OR UPDATE OF parent_id ON domains
       FOR EACH ROW EXECUTE FUNCTION prevent_domain_cycle()`,
      `CREATE TRIGGER trg_relation_rules_language BEFORE INSERT OR UPDATE ON relation_rules
       FOR EACH ROW EXECUTE FUNCTION validate_relation_rule_language()`,
      `CREATE TRIGGER trg_relation_rules_in_use BEFORE UPDATE OR DELETE ON relation_rules
       FOR EACH ROW EXECUTE FUNCTION prevent_used_relation_rule_change()`,
      `CREATE TRIGGER trg_pos_property_categories_language BEFORE INSERT OR UPDATE ON pos_property_categories
       FOR EACH ROW EXECUTE FUNCTION validate_pos_property_category_language()`,
      `CREATE TRIGGER trg_words_language BEFORE INSERT OR UPDATE ON words
       FOR EACH ROW EXECUTE FUNCTION validate_word_language()`,
      `CREATE TRIGGER trg_pronunciations_language BEFORE INSERT OR UPDATE ON pronunciations
       FOR EACH ROW EXECUTE FUNCTION validate_pronunciation_language()`,
      `CREATE TRIGGER trg_meaning_relations_valid BEFORE INSERT OR UPDATE ON meaning_relations
       FOR EACH ROW EXECUTE FUNCTION validate_meaning_relation()`,
      `CREATE TRIGGER trg_meaning_properties_exclusive BEFORE INSERT OR UPDATE ON meaning_properties
       FOR EACH ROW EXECUTE FUNCTION validate_meaning_property()`,
      `CREATE TRIGGER trg_property_category_exclusivity BEFORE UPDATE OF is_mutually_exclusive ON property_categories
       FOR EACH ROW EXECUTE FUNCTION prevent_invalid_exclusive_category_update()`,
      `CREATE TRIGGER trg_meaning_domains_language BEFORE INSERT OR UPDATE ON meaning_domains
       FOR EACH ROW EXECUTE FUNCTION validate_meaning_domain_language()`,
      `CREATE TRIGGER trg_translations_valid BEFORE INSERT OR UPDATE ON translations
       FOR EACH ROW EXECUTE FUNCTION validate_translation_links()`,
      `CREATE TRIGGER trg_word_list_categories_valid BEFORE INSERT OR UPDATE OF parent_id, user_id ON word_list_categories
       FOR EACH ROW EXECUTE FUNCTION validate_word_list_category()`,
      `CREATE TRIGGER trg_word_list_items_dictionary BEFORE INSERT OR UPDATE ON word_list_items
       FOR EACH ROW EXECUTE FUNCTION validate_word_list_item_dictionary()`,
      `CREATE TRIGGER trg_word_list_category_change BEFORE UPDATE OF category_id ON word_lists
       FOR EACH ROW EXECUTE FUNCTION validate_word_list_category_change()`,
      `CREATE TRIGGER trg_dictionary_source_language BEFORE UPDATE OF source_language_id ON dictionaries
       FOR EACH ROW EXECUTE FUNCTION validate_dictionary_source_language_change()`,
      `CREATE TRIGGER trg_part_of_speech_language BEFORE UPDATE OF language_id ON parts_of_speech
       FOR EACH ROW EXECUTE FUNCTION validate_part_of_speech_language_change()`,
      `CREATE TRIGGER trg_property_category_language BEFORE UPDATE OF language_id ON property_categories
       FOR EACH ROW EXECUTE FUNCTION validate_property_category_language_change()`,
      `CREATE TRIGGER trg_pronunciation_category_language BEFORE UPDATE OF language_id ON pronunciation_categories
       FOR EACH ROW EXECUTE FUNCTION validate_pronunciation_category_language_change()`,
      `CREATE TRIGGER trg_domain_language BEFORE UPDATE OF language_id ON domains
       FOR EACH ROW EXECUTE FUNCTION validate_domain_language_change()`,
      `CREATE TRIGGER trg_word_list_category_dictionary BEFORE UPDATE OF dictionary_id ON word_list_categories
       FOR EACH ROW EXECUTE FUNCTION validate_word_list_category_dictionary_change()`,
      `CREATE TRIGGER trg_dictionary_word_count AFTER INSERT OR UPDATE OF dictionary_id OR DELETE ON words
       FOR EACH ROW EXECUTE FUNCTION update_dictionary_word_count()`,
      `CREATE TRIGGER trg_word_list_item_counts AFTER INSERT OR UPDATE OR DELETE ON word_list_items
       FOR EACH ROW EXECUTE FUNCTION update_word_list_counts()`,
      `CREATE TRIGGER trg_word_list_category_counts AFTER INSERT OR UPDATE OF category_id OR DELETE ON word_lists
       FOR EACH ROW EXECUTE FUNCTION update_word_list_category_counts()`,
    ];
    for (const trigger of triggers) {
      await queryRunner.query(trigger);
    }
  }

  async down(): Promise<void> {
    throw new Error(
      'This initial schema migration cannot be reverted without deleting data.',
    );
  }
}
