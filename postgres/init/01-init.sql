-- Extensiones y base de test para la migración a PostgreSQL (F1).
--
-- Se ejecuta una sola vez, cuando el volumen está vacío (docker-entrypoint-initdb.d).
-- Los scripts .sql de init corren bajo psql, así que CREATE DATABASE y \connect son válidos
-- aquí aunque no lo sean dentro de una transacción.

-- Extensiones en la base principal.
--   ltree   – path materializado de la genealogía MLM (F2.1): consultas de downline por prefijo.
--   pgcrypto– gen_random_uuid() para claves primarias en tablas nuevas.
--   citext  – comparación sin distinguir mayúsculas, reemplazo de COLLATE NOCASE (12 usos en el core).
CREATE EXTENSION IF NOT EXISTS ltree;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;

-- Base de test aislada para los 445 archivos *.test.ts (F1.5).
-- Cada archivo de test crea y descarta su propio schema dentro de esta base.
CREATE DATABASE gohigh_test OWNER gohigh;

\connect gohigh_test

CREATE EXTENSION IF NOT EXISTS ltree;
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;
