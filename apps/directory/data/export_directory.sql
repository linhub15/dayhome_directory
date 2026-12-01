SELECT
  json_build_object(
    'id', listing.id,
    'name', listing.name,
    'address', listing.address,
    'location', json_build_object('x', ST_X(listing.location), 'y', ST_Y(listing.location)),
    'phone', listing.phone,
    'email', listing.email,
    'isLicensed', listing.is_licensed,
    'agencyName', listing.agency_name,
    'ageGroups', listing.age_groups,
    'openHours', COALESCE(hours.entries, '[]'::json),
    'license', CASE WHEN license.id IS NOT NULL THEN json_build_object(
      'name', license.name,
      'type', license.type,
      'city', license.city,
      'postalCode', license.postal_code,
      'hasDayCare', license.has_day_care,
      'hasOutOfSchoolCare', license.has_out_of_school_care,
      'hasPreschool', license.has_preschool,
      'capacity', license.capacity
    ) END
  ) AS listing,
  to_char(listing.updated_at, 'YYYY-MM-DD') AS lastmod,
  ST_Within(
    ST_SetSRID(listing.location, 4326),
    ST_MakeEnvelope(-113.715512, 53.335624, -113.270719, 53.71737, 4326)
  ) AS on_map
FROM dayhome AS listing
LEFT JOIN license ON license.id = listing.license_id
LEFT JOIN LATERAL (
  SELECT json_agg(json_build_object(
    'weekday', weekday,
    'openAt', open_at,
    'closeAt', close_at
  ) ORDER BY weekday) AS entries
  FROM dayhome_open_hours
  WHERE dayhome_id = listing.id
) AS hours ON true
ORDER BY listing.id
