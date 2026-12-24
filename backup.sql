--
-- PostgreSQL database dump
--

\restrict 2UfYXT9Ph6gP2cE2KKbUafOU3nyacvmkKhZuI33mdGexflD9XqCrPaXyxzm58l2

-- Dumped from database version 16.16
-- Dumped by pg_dump version 16.16

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: MediaKind; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."MediaKind" AS ENUM (
    'IMAGE',
    'VIDEO'
);


ALTER TYPE public."MediaKind" OWNER TO postgres;

--
-- Name: NotificationType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."NotificationType" AS ENUM (
    'ANNOUNCEMENT_PUBLISHED',
    'UPDATE_POSTED',
    'ANNOUNCEMENT_PINNED',
    'IMPORTANT_UPDATE',
    'EVENT_CREATED',
    'POST_PENDING',
    'POST_APPROVED',
    'POST_REJECTED'
);


ALTER TYPE public."NotificationType" OWNER TO postgres;

--
-- Name: PostCategory; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."PostCategory" AS ENUM (
    'GENERAL',
    'HR',
    'OPERATIONS',
    'EVENTS',
    'REMINDER',
    'EMERGENCY'
);


ALTER TYPE public."PostCategory" OWNER TO postgres;

--
-- Name: PostStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."PostStatus" AS ENUM (
    'PENDING',
    'APPROVED',
    'REJECTED'
);


ALTER TYPE public."PostStatus" OWNER TO postgres;

--
-- Name: PostType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."PostType" AS ENUM (
    'POST',
    'ANNOUNCEMENT',
    'UPDATE'
);


ALTER TYPE public."PostType" OWNER TO postgres;

--
-- Name: RoleName; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."RoleName" AS ENUM (
    'DEVELOPER',
    'ADMIN',
    'EMPLOYEE'
);


ALTER TYPE public."RoleName" OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO postgres;

--
-- Name: activity_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity_logs (
    id text NOT NULL,
    "actorId" text,
    action text NOT NULL,
    "entityType" text,
    "entityId" text,
    metadata jsonb,
    "ipAddress" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.activity_logs OWNER TO postgres;

--
-- Name: comments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.comments (
    id text NOT NULL,
    "postId" text NOT NULL,
    "authorId" text NOT NULL,
    body text NOT NULL,
    "deletedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.comments OWNER TO postgres;

--
-- Name: departments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.departments (
    id integer NOT NULL,
    name text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.departments OWNER TO postgres;

--
-- Name: departments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.departments_id_seq OWNER TO postgres;

--
-- Name: departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.departments_id_seq OWNED BY public.departments.id;


--
-- Name: events; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.events (
    id text NOT NULL,
    title text NOT NULL,
    description text,
    location text,
    "startsAt" timestamp(3) without time zone NOT NULL,
    "endsAt" timestamp(3) without time zone,
    "createdById" text NOT NULL,
    "postId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.events OWNER TO postgres;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id text NOT NULL,
    "userId" text NOT NULL,
    type public."NotificationType" NOT NULL,
    title text NOT NULL,
    body text,
    "postId" text,
    "eventId" text,
    "readAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: post_likes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.post_likes (
    "postId" text NOT NULL,
    "userId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.post_likes OWNER TO postgres;

--
-- Name: post_media; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.post_media (
    id text NOT NULL,
    "postId" text NOT NULL,
    kind public."MediaKind" NOT NULL,
    "storageKey" text NOT NULL,
    "mimeType" text NOT NULL,
    "sizeBytes" integer NOT NULL,
    "position" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.post_media OWNER TO postgres;

--
-- Name: posts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.posts (
    id text NOT NULL,
    "authorId" text NOT NULL,
    type public."PostType" DEFAULT 'POST'::public."PostType" NOT NULL,
    category public."PostCategory",
    title text,
    body text NOT NULL,
    "isImportant" boolean DEFAULT false NOT NULL,
    "pinnedAt" timestamp(3) without time zone,
    "pinnedById" text,
    "publishedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "deletedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    status public."PostStatus" DEFAULT 'APPROVED'::public."PostStatus" NOT NULL,
    "rejectReason" text,
    "departmentId" integer
);


ALTER TABLE public.posts OWNER TO postgres;

--
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    name public."RoleName" NOT NULL,
    description text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.roles_id_seq OWNER TO postgres;

--
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- Name: seen_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.seen_items (
    "userId" text NOT NULL,
    "itemId" text NOT NULL,
    "seenAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.seen_items OWNER TO postgres;

--
-- Name: sessions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sessions (
    id text NOT NULL,
    "tokenHash" text NOT NULL,
    "userId" text NOT NULL,
    "userAgent" text,
    "ipAddress" text,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    "lastUsedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.sessions OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id text NOT NULL,
    "employeeId" text NOT NULL,
    email text NOT NULL,
    "passwordHash" text NOT NULL,
    "fullName" text NOT NULL,
    "position" text,
    "avatarKey" text,
    "roleId" integer NOT NULL,
    "departmentId" integer,
    "isActive" boolean DEFAULT true NOT NULL,
    "mustChangePassword" boolean DEFAULT true NOT NULL,
    "hideContactInfo" boolean DEFAULT false NOT NULL,
    "failedLoginCount" integer DEFAULT 0 NOT NULL,
    "lockedUntil" timestamp(3) without time zone,
    "lastLoginAt" timestamp(3) without time zone,
    "createdById" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: departments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments ALTER COLUMN id SET DEFAULT nextval('public.departments_id_seq'::regclass);


--
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
fcc92928-b66f-42fc-bfc9-42e4c0606670	5dd8f2aad9eb63a2d51496c57b77fc5f1797adb2f604b23e2654fe02b26030ce	2026-12-24 15:38:41.306155+08	20261218043929_init	\N	\N	2026-12-24 15:38:41.145248+08	1
a162ff0d-c475-4d83-85fb-3eeb2af92981	66e2b741d8254c3b92b83a672acefca6cbde2ca7cbc68097bbf8b532029c4bc1	2026-12-24 15:38:41.325043+08	20261223000000_post_likes	\N	\N	2026-12-24 15:38:41.306639+08	1
3e1e1d52-075a-4b19-992c-0a2ae7c4e7a6	62f94581e2e6c329491770b8bd05c59641a83f81e4ed89a7209b2a535b4f3a46	2026-12-24 15:38:41.328689+08	20261223010000_post_approval	\N	\N	2026-12-24 15:38:41.325611+08	1
33a4ff6a-c097-4bd3-9f2c-73e5ce565fd2	9c24ac151e5d70f46dbd730a55ee427baa71f40969b947e25f3e20c9a6770619	2026-12-24 15:38:41.340336+08	20261223020000_post_department	\N	\N	2026-12-24 15:38:41.329407+08	1
dfa8ad8b-fe3c-48a3-8919-ff098f9d0e67	8d3d4c23781a198d57820db6c7f6f4098857511d16a00293c1e0011189f9314b	2026-12-24 16:45:21.66595+08	20261224000000_seen_items	\N	\N	2026-12-24 16:45:21.585626+08	1
bdf8cdec-569e-4151-87b7-a06c3fc1e765	ae07227263de2b30a32cf8da532f4972db298873e66d062a8974b5118c9e98c4	2026-12-24 17:15:42.284966+08	20261224010000_departments	\N	\N	2026-12-24 17:15:42.23672+08	1
\.


--
-- Data for Name: activity_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.activity_logs (id, "actorId", action, "entityType", "entityId", metadata, "ipAddress", "createdAt") FROM stdin;
cmy194non0003u9aclothmw77	cmy1937w00001u9do68o8x1k3	auth.login	\N	\N	\N	::1	2026-12-24 07:40:09.504
cmy195k520005u9ac7r60q03m	cmy1937w00001u9do68o8x1k3	auth.password_changed	\N	\N	\N	::1	2026-12-24 07:40:51.638
cmy196mri0009u9ac7ljrfo9t	cmy1937w00001u9do68o8x1k3	post.create	post	cmy196mpy0007u9ac2zfucwxg	{"type": "POST", "files": 0, "category": null}	::1	2026-12-24 07:41:41.694
cmy19wvzi000eu9ac1mtuxmbw	cmy1937w00001u9do68o8x1k3	post.create	post	cmy19wvz1000bu9ac7wekpeq3	{"type": "POST", "files": 1, "category": null}	::1	2026-12-24 08:02:06.703
cmy19x7wa000gu9acseoh4sqt	cmy1937w00001u9do68o8x1k3	post.delete	post	cmy19wvz1000bu9ac7wekpeq3	{"authorId": "cmy1937w00001u9do68o8x1k3"}	::1	2026-12-24 08:02:22.138
cmy19xfgs000iu9acjv1e5z9e	cmy1937w00001u9do68o8x1k3	post.delete	post	cmy196mpy0007u9ac2zfucwxg	{"authorId": "cmy1937w00001u9do68o8x1k3"}	::1	2026-12-24 08:02:31.949
cmy1aeizo0001u9oo4d4cmyex	cmy1937w00001u9do68o8x1k3	profile.update	user	cmy1937w00001u9do68o8x1k3	{"avatar": "changed"}	::1	2026-12-24 08:15:49.667
cmy1aevoo0005u9ooacqjs6fk	cmy1937w00001u9do68o8x1k3	post.create	post	cmy1aevo80003u9oo0xcl2xev	{"type": "POST", "files": 0, "category": null}	::1	2026-12-24 08:16:06.121
cmy1af2q90009u9oon026vx2s	cmy1937w00001u9do68o8x1k3	post.create	post	cmy1af2py0007u9ootc26pv3n	{"type": "POST", "files": 0, "category": null}	::1	2026-12-24 08:16:15.249
cmy1aff1j000bu9oo14r0df9f	cmy1937w00001u9do68o8x1k3	post.delete	post	cmy1af2py0007u9ootc26pv3n	{"authorId": "cmy1937w00001u9do68o8x1k3"}	::1	2026-12-24 08:16:31.208
cmy1aixj20001u9z49xljnn3y	cmy1937w00001u9do68o8x1k3	post.delete	post	cmy1aevo80003u9oo0xcl2xev	{"authorId": "cmy1937w00001u9do68o8x1k3"}	::1	2026-12-24 08:19:15.134
cmy1aj0yq0005u9z4eez09ol3	cmy1937w00001u9do68o8x1k3	post.create	post	cmy1aj0yc0003u9z48eg6o5f9	{"type": "POST", "files": 0, "category": null}	::1	2026-12-24 08:19:19.587
cmy1ajjh20009u9z4peda3k2j	cmy1937w00001u9do68o8x1k3	post.create	post	cmy1ajjgq0007u9z464hzwepv	{"type": "ANNOUNCEMENT", "files": 0, "category": "GENERAL"}	::1	2026-12-24 08:19:43.574
cmy1aotfq0003u93wruejikhm	cmy1937w00001u9do68o8x1k3	post.create	post	cmy1aotf70001u93w3iy162ro	{"type": "UPDATE", "files": 0, "category": "GENERAL"}	::1	2026-12-24 08:23:49.766
cmy1b14pe0003u9a4g3damzcm	cmy1937w00001u9do68o8x1k3	user.create	user	cmy1b14p80001u9a4lvc7vqhr	{"role": "EMPLOYEE", "employeeId": "AG-0006"}	::1	2026-12-24 08:33:24.242
cmy1b17kd0005u9a45lz21kcu	cmy1937w00001u9do68o8x1k3	auth.logout	\N	\N	\N	::1	2026-12-24 08:33:27.95
cmy1b2xqh0003u9ywcslhy8is	cmy1937w00001u9do68o8x1k3	auth.login	\N	\N	\N	::1	2026-12-24 08:34:48.46
cmy1b41wy0007u9yw5ms5jc60	cmy1937w00001u9do68o8x1k3	user.create	user	cmy1b41ws0005u9ywo83k3nmf	{"role": "EMPLOYEE", "employeeId": "AG-00010"}	::1	2026-12-24 08:35:40.595
cmy1b45j70009u9ywsi3brc4q	cmy1937w00001u9do68o8x1k3	auth.logout	\N	\N	\N	::1	2026-12-24 08:35:45.283
cmy1b4ck0000du9yw8oiyj0op	cmy1b41ws0005u9ywo83k3nmf	auth.login	\N	\N	\N	::1	2026-12-24 08:35:54.384
cmy1b4obj000fu9yw0g0z85i0	cmy1b41ws0005u9ywo83k3nmf	auth.password_changed	\N	\N	\N	::1	2026-12-24 08:36:09.632
cmy1b6lyu000ju9yw2co9ltx3	cmy1b41ws0005u9ywo83k3nmf	post.create	post	cmy1b6lyk000hu9ywkda02d1z	{"type": "POST", "files": 0, "category": null}	::1	2026-12-24 08:37:39.894
cmy1bjeoo0001u9fw8lyvp3tr	cmy1b41ws0005u9ywo83k3nmf	auth.logout	\N	\N	\N	::1	2026-12-24 08:47:36.984
cmy1bjuy60003u9fwzp271wzi	cmy1937w00001u9do68o8x1k3	auth.login_failed	\N	\N	\N	::1	2026-12-24 08:47:58.063
cmy1bk27t0007u9fw1ktfkvod	cmy1937w00001u9do68o8x1k3	auth.login	\N	\N	\N	::1	2026-12-24 08:48:07.481
cmy1bkp91000bu9fwmpzncybk	cmy1937w00001u9do68o8x1k3	post.create	post	cmy1bkp8s0009u9fwzny2i1q4	{"type": "ANNOUNCEMENT", "files": 0, "category": "GENERAL"}	::1	2026-12-24 08:48:37.333
cmy1bkyua000pu9fwz9ckdht8	cmy1937w00001u9do68o8x1k3	post.create	post	cmy1bkyu4000nu9fw181x05dg	{"type": "ANNOUNCEMENT", "files": 0, "category": "GENERAL"}	::1	2026-12-24 08:48:49.762
cmy1bl47t0013u9fwlpxaig5t	cmy1937w00001u9do68o8x1k3	post.create	post	cmy1bl47l0011u9fwu6p712io	{"type": "ANNOUNCEMENT", "files": 0, "category": "GENERAL"}	::1	2026-12-24 08:48:56.729
cmy1bnsy80001u9yo97dlmok3	cmy1937w00001u9do68o8x1k3	auth.logout	\N	\N	\N	::1	2026-12-24 08:51:02.096
cmy1bo3mh0005u9youy6b5tkm	cmy1b41ws0005u9ywo83k3nmf	auth.login	\N	\N	\N	::1	2026-12-24 08:51:15.929
cmy1c7hog0001u9skzea1ys8j	cmy1b41ws0005u9ywo83k3nmf	profile.update	user	cmy1b41ws0005u9ywo83k3nmf	{"avatar": "changed"}	::1	2026-12-24 09:06:20.605
cmy1c7vvo0005u9skhj8qs8b4	cmy1b41ws0005u9ywo83k3nmf	post.create	post	cmy1c7vvc0003u9sk483q3p6x	{"type": "POST", "files": 0, "category": null}	::1	2026-12-24 09:06:39.013
cmy1c82ag0007u9skztsarqq1	cmy1b41ws0005u9ywo83k3nmf	auth.logout	\N	\N	\N	::1	2026-12-24 09:06:47.32
cmy1c8lhd000bu9sk05bnqwxm	cmy1937w00001u9do68o8x1k3	auth.login	\N	\N	\N	::1	2026-12-24 09:07:12.193
\.


--
-- Data for Name: comments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.comments (id, "postId", "authorId", body, "deletedAt", "createdAt", "updatedAt") FROM stdin;
demo-comment-0	demo-post-0	demo-user-1	Noted, thank you!	\N	2026-12-22 20:26:41.962	2026-12-24 08:26:41.965
demo-comment-1	demo-post-1	demo-user-2	Great job, team!	\N	2026-12-20 20:26:41.971	2026-12-24 08:26:41.973
demo-comment-2	demo-post-2	demo-user-3	Thanks for the reminder.	\N	2026-12-18 20:26:41.975	2026-12-24 08:26:41.977
demo-comment-3	demo-post-3	demo-user-4	Noted, thank you!	\N	2026-12-21 20:26:41.979	2026-12-24 08:26:41.981
demo-comment-4	demo-post-4	demo-user-4	Great job, team!	\N	2026-12-23 20:26:41.986	2026-12-24 08:26:41.988
demo-comment-5	demo-post-5	demo-user-0	Thanks for the reminder.	\N	2026-12-22 20:26:41.991	2026-12-24 08:26:41.993
demo-comment-6	demo-post-6	demo-user-1	Noted, thank you!	\N	2026-12-19 20:26:41.995	2026-12-24 08:26:41.997
demo-comment-7	demo-post-7	demo-user-3	Great job, team!	\N	2026-12-17 20:26:41.998	2026-12-24 08:26:42
\.


--
-- Data for Name: departments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.departments (id, name, "createdAt", "updatedAt") FROM stdin;
8	ADMIN	2026-12-24 17:15:42.24	2026-12-24 17:15:42.24
9	HUMAN RESOURCE	2026-12-24 17:15:42.24	2026-12-24 17:15:42.24
10	PURCHASING	2026-12-24 17:15:42.24	2026-12-24 17:15:42.24
11	MECHANICAL	2026-12-24 17:15:42.24	2026-12-24 17:15:42.24
12	WAREHOUSE	2026-12-24 17:15:42.24	2026-12-24 17:15:42.24
13	QCA-QC	2026-12-24 17:15:42.24	2026-12-24 17:15:42.24
14	QCA-QA	2026-12-24 17:15:42.24	2026-12-24 17:15:42.24
15	QCA-RND	2026-12-24 17:15:42.24	2026-12-24 17:15:42.24
16	PRODUCTION	2026-12-24 17:15:42.24	2026-12-24 17:15:42.24
17	KAIZEN	2026-12-24 17:15:42.24	2026-12-24 17:15:42.24
18	ELECTRICAL	2026-12-24 17:15:42.24	2026-12-24 17:15:42.24
19	E-SYSTEM DEV	2026-12-24 17:15:42.24	2026-12-24 17:15:42.24
\.


--
-- Data for Name: events; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.events (id, title, description, location, "startsAt", "endsAt", "createdById", "postId", "createdAt", "updatedAt") FROM stdin;
demo-event-0	Company year-end gathering	Food, games and recognition.	Main hall	2026-12-29 07:00:00	\N	demo-user-0	\N	2026-12-21 08:26:41.999	2026-12-24 08:26:42.001
demo-event-1	Safety and first-aid training	Open to all departments.	Training room	2027-01-07 01:00:00	\N	demo-user-0	\N	2026-12-21 08:26:42.003	2026-12-24 08:26:42.005
demo-event-2	Quarterly town hall	Company updates and open questions.	Conference room	2027-01-14 05:00:00	\N	demo-user-0	\N	2026-12-21 08:26:42.005	2026-12-24 08:26:42.007
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, "userId", type, title, body, "postId", "eventId", "readAt", "createdAt") FROM stdin;
cmy1ajjh7000au9z4myanv5df	cmy1937yl0003u9do1011d511	ANNOUNCEMENT_PUBLISHED	New announcement: ANNOUNCEMENT TEST	TEST	cmy1ajjgq0007u9z464hzwepv	\N	\N	2026-12-24 08:19:43.579
cmy1ajjh7000bu9z47gtkuqvp	cmy19380z0005u9do7kwpkh1n	ANNOUNCEMENT_PUBLISHED	New announcement: ANNOUNCEMENT TEST	TEST	cmy1ajjgq0007u9z464hzwepv	\N	\N	2026-12-24 08:19:43.579
cmy1aotfx0004u93wanwmbnry	cmy1937yl0003u9do1011d511	UPDATE_POSTED	New update: CONGRATS TO KAIZEN DEPT	congrats to kaizen dept .................................................................................................... Thank you for your Service Kaizen Dept!!	cmy1aotf70001u93w3iy162ro	\N	\N	2026-12-24 08:23:49.773
cmy1aotfx0005u93wwhxinbub	cmy19380z0005u9do7kwpkh1n	UPDATE_POSTED	New update: CONGRATS TO KAIZEN DEPT	congrats to kaizen dept .................................................................................................... Thank you for your Service Kaizen Dept!!	cmy1aotf70001u93w3iy162ro	\N	\N	2026-12-24 08:23:49.773
cmy1b6lz1000ku9ywqdyagito	cmy1937yl0003u9do1011d511	POST_PENDING	A post is waiting for approval	Test	cmy1b6lyk000hu9ywkda02d1z	\N	\N	2026-12-24 08:37:39.901
cmy1b6lz1000lu9yw0ib718mj	demo-user-0	POST_PENDING	A post is waiting for approval	Test	cmy1b6lyk000hu9ywkda02d1z	\N	\N	2026-12-24 08:37:39.901
cmy1b6lz1000mu9yw1e4mnfbu	cmy1937w00001u9do68o8x1k3	POST_PENDING	A post is waiting for approval	Test	cmy1b6lyk000hu9ywkda02d1z	\N	\N	2026-12-24 08:37:39.901
cmy1bkp97000cu9fww2uj9d4j	cmy1937yl0003u9do1011d511	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkp8s0009u9fwzny2i1q4	\N	\N	2026-12-24 08:48:37.339
cmy1bkp97000du9fwlo5q5u8s	cmy19380z0005u9do7kwpkh1n	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkp8s0009u9fwzny2i1q4	\N	\N	2026-12-24 08:48:37.339
cmy1bkp97000eu9fwb6qw31j0	demo-user-0	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkp8s0009u9fwzny2i1q4	\N	\N	2026-12-24 08:48:37.339
cmy1bkp97000fu9fwablrvl21	demo-user-1	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkp8s0009u9fwzny2i1q4	\N	\N	2026-12-24 08:48:37.339
cmy1bkp97000gu9fwu6bqjfiq	demo-user-2	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkp8s0009u9fwzny2i1q4	\N	\N	2026-12-24 08:48:37.339
cmy1bkp97000hu9fwu2alnx2d	demo-user-3	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkp8s0009u9fwzny2i1q4	\N	\N	2026-12-24 08:48:37.339
cmy1bkp97000iu9fw3eygb12r	demo-user-4	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkp8s0009u9fwzny2i1q4	\N	\N	2026-12-24 08:48:37.339
cmy1bkp97000ju9fw2azgmx34	demo-user-5	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkp8s0009u9fwzny2i1q4	\N	\N	2026-12-24 08:48:37.339
cmy1bkp97000ku9fwup2djqwz	cmy1b14p80001u9a4lvc7vqhr	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkp8s0009u9fwzny2i1q4	\N	\N	2026-12-24 08:48:37.339
cmy1bkp97000lu9fwe5zysk59	cmy1b41ws0005u9ywo83k3nmf	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkp8s0009u9fwzny2i1q4	\N	\N	2026-12-24 08:48:37.339
cmy1bkyud000qu9fwf45d8hu5	cmy1937yl0003u9do1011d511	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkyu4000nu9fw181x05dg	\N	\N	2026-12-24 08:48:49.765
cmy1bkyud000ru9fwx29kprpd	cmy19380z0005u9do7kwpkh1n	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkyu4000nu9fw181x05dg	\N	\N	2026-12-24 08:48:49.765
cmy1bkyud000su9fwqssmrymi	demo-user-0	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkyu4000nu9fw181x05dg	\N	\N	2026-12-24 08:48:49.765
cmy1bkyud000tu9fwoqrvoa2g	demo-user-1	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkyu4000nu9fw181x05dg	\N	\N	2026-12-24 08:48:49.765
cmy1bkyud000uu9fwe17ffljq	demo-user-2	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkyu4000nu9fw181x05dg	\N	\N	2026-12-24 08:48:49.765
cmy1bkyud000vu9fw5dze5n0y	demo-user-3	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkyu4000nu9fw181x05dg	\N	\N	2026-12-24 08:48:49.765
cmy1bkyud000wu9fwdo20bx7b	demo-user-4	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkyu4000nu9fw181x05dg	\N	\N	2026-12-24 08:48:49.765
cmy1bkyud000xu9fwxav3qzjh	demo-user-5	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkyu4000nu9fw181x05dg	\N	\N	2026-12-24 08:48:49.765
cmy1bkyud000yu9fwzw7grbr8	cmy1b14p80001u9a4lvc7vqhr	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkyu4000nu9fw181x05dg	\N	\N	2026-12-24 08:48:49.765
cmy1bkyud000zu9fwgfld1z0a	cmy1b41ws0005u9ywo83k3nmf	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bkyu4000nu9fw181x05dg	\N	\N	2026-12-24 08:48:49.765
cmy1bl47y0014u9fwibi5mcel	cmy1937yl0003u9do1011d511	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bl47l0011u9fwu6p712io	\N	\N	2026-12-24 08:48:56.734
cmy1bl47y0015u9fwehw8uncr	cmy19380z0005u9do7kwpkh1n	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bl47l0011u9fwu6p712io	\N	\N	2026-12-24 08:48:56.734
cmy1bl47y0016u9fwhbdrckzm	demo-user-0	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bl47l0011u9fwu6p712io	\N	\N	2026-12-24 08:48:56.734
cmy1bl47y0017u9fwtd1j56p5	demo-user-1	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bl47l0011u9fwu6p712io	\N	\N	2026-12-24 08:48:56.734
cmy1bl47y0018u9fwuhyfbnit	demo-user-2	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bl47l0011u9fwu6p712io	\N	\N	2026-12-24 08:48:56.734
cmy1bl47y0019u9fwfz09y9po	demo-user-3	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bl47l0011u9fwu6p712io	\N	\N	2026-12-24 08:48:56.734
cmy1bl47y001au9fw8mtpm2b1	demo-user-4	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bl47l0011u9fwu6p712io	\N	\N	2026-12-24 08:48:56.734
cmy1bl47y001bu9fwcd94lnw0	demo-user-5	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bl47l0011u9fwu6p712io	\N	\N	2026-12-24 08:48:56.734
cmy1bl47y001cu9fw5q3r1242	cmy1b14p80001u9a4lvc7vqhr	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bl47l0011u9fwu6p712io	\N	\N	2026-12-24 08:48:56.734
cmy1bl47y001du9fwofabk865	cmy1b41ws0005u9ywo83k3nmf	ANNOUNCEMENT_PUBLISHED	New announcement: TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	cmy1bl47l0011u9fwu6p712io	\N	\N	2026-12-24 08:48:56.734
\.


--
-- Data for Name: post_likes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.post_likes ("postId", "userId", "createdAt") FROM stdin;
demo-post-0	demo-user-1	2026-12-24 08:26:41.961
demo-post-0	demo-user-2	2026-12-24 08:26:41.961
demo-post-1	demo-user-0	2026-12-24 08:26:41.971
demo-post-1	demo-user-2	2026-12-24 08:26:41.971
demo-post-1	demo-user-3	2026-12-24 08:26:41.971
demo-post-2	demo-user-1	2026-12-24 08:26:41.976
demo-post-2	demo-user-2	2026-12-24 08:26:41.976
demo-post-2	demo-user-3	2026-12-24 08:26:41.976
demo-post-2	demo-user-4	2026-12-24 08:26:41.976
demo-post-3	demo-user-0	2026-12-24 08:26:41.98
demo-post-3	demo-user-2	2026-12-24 08:26:41.98
demo-post-3	demo-user-3	2026-12-24 08:26:41.98
demo-post-3	demo-user-4	2026-12-24 08:26:41.98
demo-post-3	demo-user-5	2026-12-24 08:26:41.98
demo-post-4	demo-user-0	2026-12-24 08:26:41.987
demo-post-4	demo-user-1	2026-12-24 08:26:41.987
demo-post-5	demo-user-0	2026-12-24 08:26:41.992
demo-post-5	demo-user-1	2026-12-24 08:26:41.992
demo-post-5	demo-user-2	2026-12-24 08:26:41.992
demo-post-6	demo-user-0	2026-12-24 08:26:41.996
demo-post-6	demo-user-1	2026-12-24 08:26:41.996
demo-post-6	demo-user-2	2026-12-24 08:26:41.996
demo-post-6	demo-user-3	2026-12-24 08:26:41.996
demo-post-7	demo-user-0	2026-12-24 08:26:41.999
demo-post-7	demo-user-1	2026-12-24 08:26:41.999
demo-post-7	demo-user-3	2026-12-24 08:26:41.999
demo-post-7	demo-user-4	2026-12-24 08:26:41.999
demo-post-7	demo-user-5	2026-12-24 08:26:41.999
cmy1aotf70001u93w3iy162ro	cmy1b41ws0005u9ywo83k3nmf	2026-12-24 08:36:18.396
cmy1ajjgq0007u9z464hzwepv	cmy1b41ws0005u9ywo83k3nmf	2026-12-24 08:36:18.398
cmy1aj0yc0003u9z48eg6o5f9	cmy1b41ws0005u9ywo83k3nmf	2026-12-24 08:36:18.586
demo-post-4	cmy1b41ws0005u9ywo83k3nmf	2026-12-24 08:36:20.201
\.


--
-- Data for Name: post_media; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.post_media (id, "postId", kind, "storageKey", "mimeType", "sizeBytes", "position", "createdAt") FROM stdin;
cmy19wvz1000cu9ac5ftu0w7t	cmy19wvz1000bu9ac7wekpeq3	VIDEO	1d2e9a5fba359f8e9ddda95967007fc9.mp4	video/mp4	2562715	0	2026-12-24 08:02:06.685
\.


--
-- Data for Name: posts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.posts (id, "authorId", type, category, title, body, "isImportant", "pinnedAt", "pinnedById", "publishedAt", "deletedAt", "createdAt", "updatedAt", status, "rejectReason", "departmentId") FROM stdin;
cmy19wvz1000bu9ac7wekpeq3	cmy1937w00001u9do68o8x1k3	POST	\N	\N	test	f	\N	\N	2026-12-24 08:02:06.685	2026-12-24 08:02:22.129	2026-12-24 08:02:06.685	2026-12-24 08:02:22.132	APPROVED	\N	\N
cmy196mpy0007u9ac2zfucwxg	cmy1937w00001u9do68o8x1k3	POST	\N	\N	Testing dev	f	\N	\N	2026-12-24 07:41:41.638	2026-12-24 08:02:31.942	2026-12-24 07:41:41.638	2026-12-24 08:02:31.944	APPROVED	\N	\N
cmy1af2py0007u9ootc26pv3n	cmy1937w00001u9do68o8x1k3	POST	\N	\N	Test Dev NF DEPARTMENT	f	\N	\N	2026-12-24 08:16:15.239	2026-12-24 08:16:31.201	2026-12-24 08:16:15.239	2026-12-24 08:16:31.203	APPROVED	\N	\N
cmy1aevo80003u9oo0xcl2xev	cmy1937w00001u9do68o8x1k3	POST	\N	\N	Test Dev NF ALL	f	\N	\N	2026-12-24 08:16:06.104	2026-12-24 08:19:15.127	2026-12-24 08:16:06.104	2026-12-24 08:19:15.128	APPROVED	\N	\N
cmy1aj0yc0003u9z48eg6o5f9	cmy1937w00001u9do68o8x1k3	POST	\N	\N	Test Dev NF ALL	f	\N	\N	2026-12-24 08:19:19.572	\N	2026-12-24 08:19:19.572	2026-12-24 08:19:19.572	APPROVED	\N	\N
cmy1ajjgq0007u9z464hzwepv	cmy1937w00001u9do68o8x1k3	ANNOUNCEMENT	GENERAL	ANNOUNCEMENT TEST	TEST	f	\N	\N	2026-12-24 08:19:43.563	\N	2026-12-24 08:19:43.563	2026-12-24 08:19:43.563	APPROVED	\N	\N
cmy1aotf70001u93w3iy162ro	cmy1937w00001u9do68o8x1k3	UPDATE	GENERAL	CONGRATS TO KAIZEN DEPT	congrats to kaizen dept .................................................................................................... Thank you for your Service Kaizen Dept!!	f	\N	\N	2026-12-24 08:23:49.748	\N	2026-12-24 08:23:49.748	2026-12-24 08:23:49.748	APPROVED	\N	\N
demo-post-0	demo-user-0	ANNOUNCEMENT	HR	Holiday schedule for year-end	Please check your shift schedule for the holidays with your supervisor. HR is open for questions.	f	\N	\N	2026-12-22 08:26:41.951	\N	2026-12-22 08:26:41.951	2026-12-24 08:26:41.954	APPROVED	\N	\N
demo-post-1	demo-user-1	ANNOUNCEMENT	OPERATIONS	Monthly safety briefing	All plant staff are asked to join the safety briefing before the start of shift. Bring your PPE.	f	\N	\N	2026-12-20 08:26:41.967	\N	2026-12-20 08:26:41.967	2026-12-24 08:26:41.969	APPROVED	\N	\N
demo-post-2	demo-user-0	ANNOUNCEMENT	REMINDER	Update your emergency contacts	Kindly send HR your latest emergency contact details.	f	\N	\N	2026-12-18 08:26:41.973	\N	2026-12-18 08:26:41.973	2026-12-24 08:26:41.975	APPROVED	\N	\N
demo-post-3	demo-user-1	UPDATE	OPERATIONS	Line 2 maintenance completed	Preventive maintenance on Line 2 is finished and production is back to normal. Thank you, team.	f	\N	\N	2026-12-21 08:26:41.976	\N	2026-12-21 08:26:41.976	2026-12-24 08:26:41.978	APPROVED	\N	\N
demo-post-4	demo-user-5	POST	\N	\N	Reminder from IT: lock your screen when you leave your desk. Small habit, big help.	f	\N	\N	2026-12-23 08:26:41.98	\N	2026-12-23 08:26:41.98	2026-12-24 08:26:41.982	APPROVED	\N	\N
demo-post-5	demo-user-3	POST	\N	\N	Smooth dispatch today. Great teamwork between the warehouse and the drivers!	f	\N	\N	2026-12-22 08:26:41.988	\N	2026-12-22 08:26:41.988	2026-12-24 08:26:41.99	APPROVED	\N	\N
demo-post-6	demo-user-4	POST	\N	\N	Happy to share that we welcomed new customers this month. Thanks to everyone who helped.	f	\N	\N	2026-12-19 08:26:41.993	\N	2026-12-19 08:26:41.993	2026-12-24 08:26:41.995	APPROVED	\N	\N
demo-post-7	demo-user-2	POST	\N	\N	Friendly reminder to submit your reimbursement forms early so we can process them on time.	f	\N	\N	2026-12-17 08:26:41.996	\N	2026-12-17 08:26:41.996	2026-12-24 08:26:41.998	APPROVED	\N	\N
cmy1bkp8s0009u9fwzny2i1q4	cmy1937w00001u9do68o8x1k3	ANNOUNCEMENT	GENERAL	TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	f	\N	\N	2026-12-24 08:48:37.324	\N	2026-12-24 08:48:37.324	2026-12-24 08:48:37.324	APPROVED	\N	\N
cmy1bkyu4000nu9fw181x05dg	cmy1937w00001u9do68o8x1k3	ANNOUNCEMENT	GENERAL	TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	f	\N	\N	2026-12-24 08:48:49.757	\N	2026-12-24 08:48:49.757	2026-12-24 08:48:49.757	APPROVED	\N	\N
cmy1bl47l0011u9fwu6p712io	cmy1937w00001u9do68o8x1k3	ANNOUNCEMENT	GENERAL	TEST ANNOUNCEMENT RED DOTS	TEST ANNOUNCEMENT RED DOTS	f	\N	\N	2026-12-24 08:48:56.721	\N	2026-12-24 08:48:56.721	2026-12-24 08:48:56.721	APPROVED	\N	\N
cmy1c7vvc0003u9sk483q3p6x	cmy1b41ws0005u9ywo83k3nmf	POST	\N	\N	Test employee fast uploads	f	\N	\N	2026-12-24 09:06:38.999	\N	2026-12-24 09:06:38.999	2026-12-24 09:06:38.999	APPROVED	\N	19
cmy1b6lyk000hu9ywkda02d1z	cmy1b41ws0005u9ywo83k3nmf	POST	\N	\N	Test	f	\N	\N	2026-12-24 08:37:39.885	\N	2026-12-24 08:37:39.885	2026-12-24 08:37:39.885	PENDING	\N	19
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (id, name, description, "createdAt", "updatedAt") FROM stdin;
1	DEVELOPER	Full system access	2026-12-24 07:39:02.313	2026-12-24 07:39:02.313
2	ADMIN	Content and community management	2026-12-24 07:39:02.336	2026-12-24 07:39:02.336
3	EMPLOYEE	Read-only access to company content	2026-12-24 07:39:02.337	2026-12-24 07:39:02.337
\.


--
-- Data for Name: seen_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.seen_items ("userId", "itemId", "seenAt") FROM stdin;
cmy1b41ws0005u9ywo83k3nmf	demo-event-2	2026-12-24 08:45:53.444
cmy1b41ws0005u9ywo83k3nmf	demo-event-0	2026-12-24 08:45:53.458
cmy1b41ws0005u9ywo83k3nmf	demo-event-1	2026-12-24 08:45:53.458
cmy1937w00001u9do68o8x1k3	cmy1bl47l0011u9fwu6p712io	2026-12-24 08:49:04.443
cmy1b41ws0005u9ywo83k3nmf	demo-post-0	2026-12-24 08:51:23.25
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sessions (id, "tokenHash", "userId", "userAgent", "ipAddress", "expiresAt", "lastUsedAt", "createdAt") FROM stdin;
cmy1c8lh30009u9skuiify0o4	e6c244291a784af03d91d0d3bd71677c7ea472eba6cae7b882a80ea570443638	cmy1937w00001u9do68o8x1k3	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36	::1	2026-12-31 09:07:12.182	2026-12-24 09:16:01.093	2026-12-24 09:07:12.184
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, "employeeId", email, "passwordHash", "fullName", "position", "avatarKey", "roleId", "departmentId", "isActive", "mustChangePassword", "hideContactInfo", "failedLoginCount", "lockedUntil", "lastLoginAt", "createdById", "createdAt", "updatedAt") FROM stdin;
demo-user-2	DEMO-102	angela.cruz@demo.invalid	$argon2id$v=19$m=65536,t=3,p=4$Oo252/4C7fwMtxmtuGQ/jQ$HbNvpIHumr87G+DCzbs5fWIO6DCV1o8BClgxiMSrMz0	Angela Cruz	Accountant	\N	3	8	t	t	f	0	\N	\N	\N	2026-12-24 08:26:41.945	2026-12-24 08:26:41.945
demo-user-4	DEMO-104	grace.mendoza@demo.invalid	$argon2id$v=19$m=65536,t=3,p=4$Oo252/4C7fwMtxmtuGQ/jQ$HbNvpIHumr87G+DCzbs5fWIO6DCV1o8BClgxiMSrMz0	Grace Mendoza	Sales Officer	\N	3	8	t	t	f	0	\N	\N	\N	2026-12-24 08:26:41.948	2026-12-24 08:26:41.948
cmy1b14p80001u9a4lvc7vqhr	AG-0006	sarahcunanan@atlanticgrains.com	$argon2id$v=19$m=65536,t=3,p=4$CXXWDFPLIPZtZ5W9LjmWPg$1XLypw+4LKQw0sqKYiDEKZFEN7UuCr716Ymzo1Af4bA	Sarahcunanan	asdasd	\N	3	9	t	t	f	0	\N	\N	cmy1937w00001u9do68o8x1k3	2026-12-24 08:33:24.236	2026-12-24 08:33:24.236
demo-user-0	DEMO-100	maria.santos@demo.invalid	$argon2id$v=19$m=65536,t=3,p=4$Oo252/4C7fwMtxmtuGQ/jQ$HbNvpIHumr87G+DCzbs5fWIO6DCV1o8BClgxiMSrMz0	Maria Santos	HR Manager	\N	2	9	t	t	f	0	\N	\N	\N	2026-12-24 08:26:41.933	2026-12-24 08:26:41.933
cmy1937yl0003u9do1011d511	AG-0002	admin@atlanticgrains.com	$argon2id$v=19$m=65536,t=3,p=4$Ieblsc+zQ1UuC/JzLVmHhg$AviRnPxGnMXmF+XHpagjjFlSqFzc8xBQI4I8Zu1VLv0	Demo Admin	Communications Officer	\N	2	9	t	t	f	0	\N	\N	\N	2026-12-24 07:39:02.542	2026-12-24 07:39:02.542
demo-user-3	DEMO-103	mark.villanueva@demo.invalid	$argon2id$v=19$m=65536,t=3,p=4$Oo252/4C7fwMtxmtuGQ/jQ$HbNvpIHumr87G+DCzbs5fWIO6DCV1o8BClgxiMSrMz0	Mark Villanueva	Logistics Coordinator	\N	3	12	t	t	f	0	\N	\N	\N	2026-12-24 08:26:41.947	2026-12-24 08:26:41.947
demo-user-1	DEMO-101	jose.reyes@demo.invalid	$argon2id$v=19$m=65536,t=3,p=4$Oo252/4C7fwMtxmtuGQ/jQ$HbNvpIHumr87G+DCzbs5fWIO6DCV1o8BClgxiMSrMz0	Jose Reyes	Plant Supervisor	\N	3	16	t	t	f	0	\N	\N	\N	2026-12-24 08:26:41.943	2026-12-24 08:26:41.943
cmy19380z0005u9do7kwpkh1n	AG-0003	employee@atlanticgrains.com	$argon2id$v=19$m=65536,t=3,p=4$zJygUQrT34zY59g2GKmMjg$s+xahTD6BlMxTu/mUwl70BYWDmTiKx1eCF0CXHTtFjg	Demo Employee	Operations Staff	\N	3	16	t	t	f	0	\N	\N	\N	2026-12-24 07:39:02.627	2026-12-24 07:39:02.627
cmy1937w00001u9do68o8x1k3	AG-0001	developer@atlanticgrains.com	$argon2id$v=19$m=65536,t=3,p=4$ZxBswXbL21N9W3Q+nE0xaw$TzBwjabD/U4ZfGa/dzfd9On5gGCbncCfxuYykdMGV4I	Demo Developer	Systems Developer	b1c092a0aaf7e90ad451380af75e50be.png	1	19	t	f	f	0	\N	2026-12-24 09:07:12.088	\N	2026-12-24 07:39:02.447	2026-12-24 09:07:12.179
cmy1b41ws0005u9ywo83k3nmf	AG-00010	kienlawagan@atlanticgrains.com	$argon2id$v=19$m=65536,t=3,p=4$uCXK2OPdj1o7aUjxh5a0mQ$KaIFDJC/oIaJgKBAGoA9n6VqkJP6Y2VAH0zoUb+fbn4	kienlawagan	\N	2d37615a2381ca2584017d6e11274bdd.png	3	19	t	f	f	0	\N	2026-12-24 08:51:15.813	cmy1937w00001u9do68o8x1k3	2026-12-24 08:35:40.588	2026-12-24 09:06:20.599
demo-user-5	DEMO-105	paolo.garcia@demo.invalid	$argon2id$v=19$m=65536,t=3,p=4$Oo252/4C7fwMtxmtuGQ/jQ$HbNvpIHumr87G+DCzbs5fWIO6DCV1o8BClgxiMSrMz0	Paolo Garcia	IT Support	\N	3	19	t	t	f	0	\N	\N	\N	2026-12-24 08:26:41.95	2026-12-24 08:26:41.95
\.


--
-- Name: departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.departments_id_seq', 19, true);


--
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.roles_id_seq', 3, true);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: activity_logs activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_pkey PRIMARY KEY (id);


--
-- Name: comments comments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT comments_pkey PRIMARY KEY (id);


--
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- Name: events events_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: post_likes post_likes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.post_likes
    ADD CONSTRAINT post_likes_pkey PRIMARY KEY ("postId", "userId");


--
-- Name: post_media post_media_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.post_media
    ADD CONSTRAINT post_media_pkey PRIMARY KEY (id);


--
-- Name: posts posts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_pkey PRIMARY KEY (id);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- Name: seen_items seen_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.seen_items
    ADD CONSTRAINT seen_items_pkey PRIMARY KEY ("userId", "itemId");


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: activity_logs_action_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX activity_logs_action_idx ON public.activity_logs USING btree (action);


--
-- Name: activity_logs_actorId_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "activity_logs_actorId_createdAt_idx" ON public.activity_logs USING btree ("actorId", "createdAt" DESC);


--
-- Name: activity_logs_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "activity_logs_createdAt_idx" ON public.activity_logs USING btree ("createdAt" DESC);


--
-- Name: comments_authorId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "comments_authorId_idx" ON public.comments USING btree ("authorId");


--
-- Name: comments_postId_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "comments_postId_createdAt_idx" ON public.comments USING btree ("postId", "createdAt");


--
-- Name: departments_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX departments_name_key ON public.departments USING btree (name);


--
-- Name: events_startsAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "events_startsAt_idx" ON public.events USING btree ("startsAt");


--
-- Name: notifications_userId_readAt_createdAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "notifications_userId_readAt_createdAt_idx" ON public.notifications USING btree ("userId", "readAt", "createdAt" DESC);


--
-- Name: post_likes_userId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "post_likes_userId_idx" ON public.post_likes USING btree ("userId");


--
-- Name: post_media_postId_position_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "post_media_postId_position_idx" ON public.post_media USING btree ("postId", "position");


--
-- Name: post_media_storageKey_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "post_media_storageKey_key" ON public.post_media USING btree ("storageKey");


--
-- Name: posts_authorId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "posts_authorId_idx" ON public.posts USING btree ("authorId");


--
-- Name: posts_deletedAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "posts_deletedAt_idx" ON public.posts USING btree ("deletedAt");


--
-- Name: posts_departmentId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "posts_departmentId_idx" ON public.posts USING btree ("departmentId");


--
-- Name: posts_pinnedAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "posts_pinnedAt_idx" ON public.posts USING btree ("pinnedAt");


--
-- Name: posts_publishedAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "posts_publishedAt_idx" ON public.posts USING btree ("publishedAt" DESC);


--
-- Name: posts_type_category_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX posts_type_category_idx ON public.posts USING btree (type, category);


--
-- Name: roles_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX roles_name_key ON public.roles USING btree (name);


--
-- Name: sessions_expiresAt_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "sessions_expiresAt_idx" ON public.sessions USING btree ("expiresAt");


--
-- Name: sessions_tokenHash_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "sessions_tokenHash_key" ON public.sessions USING btree ("tokenHash");


--
-- Name: sessions_userId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "sessions_userId_idx" ON public.sessions USING btree ("userId");


--
-- Name: users_departmentId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "users_departmentId_idx" ON public.users USING btree ("departmentId");


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: users_employeeId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "users_employeeId_key" ON public.users USING btree ("employeeId");


--
-- Name: users_isActive_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "users_isActive_idx" ON public.users USING btree ("isActive");


--
-- Name: users_roleId_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX "users_roleId_idx" ON public.users USING btree ("roleId");


--
-- Name: activity_logs activity_logs_actorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT "activity_logs_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: comments comments_authorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT "comments_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: comments comments_postId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT "comments_postId_fkey" FOREIGN KEY ("postId") REFERENCES public.posts(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: events events_createdById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT "events_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: events events_postId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT "events_postId_fkey" FOREIGN KEY ("postId") REFERENCES public.posts(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: notifications notifications_eventId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "notifications_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES public.events(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: notifications notifications_postId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "notifications_postId_fkey" FOREIGN KEY ("postId") REFERENCES public.posts(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: notifications notifications_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: post_likes post_likes_postId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.post_likes
    ADD CONSTRAINT "post_likes_postId_fkey" FOREIGN KEY ("postId") REFERENCES public.posts(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: post_likes post_likes_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.post_likes
    ADD CONSTRAINT "post_likes_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: post_media post_media_postId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.post_media
    ADD CONSTRAINT "post_media_postId_fkey" FOREIGN KEY ("postId") REFERENCES public.posts(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: posts posts_authorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT "posts_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: posts posts_departmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT "posts_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES public.departments(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: posts posts_pinnedById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT "posts_pinnedById_fkey" FOREIGN KEY ("pinnedById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: sessions sessions_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT "sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: users users_createdById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "users_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: users users_departmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "users_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES public.departments(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: users users_roleId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT "users_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES public.roles(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict 2UfYXT9Ph6gP2cE2KKbUafOU3nyacvmkKhZuI33mdGexflD9XqCrPaXyxzm58l2

