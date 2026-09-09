-- JSI Cabinetry public schema (applied on project gytdqouoovtwbquhgcqm)
-- Public read for published catalog/gallery and active dealers.
-- Admin writes via is_admin(). Visualizer sessions go through RPCs.

-- tables: admins, styles, gallery_items, dealers, visualizer_sessions, leads
-- RPCs: start_visualizer_session, finalize_visualizer_session,
--       get_visualizer_session, count_recent_visualizer_sessions
-- storage buckets: catalog, gallery, visualizer
