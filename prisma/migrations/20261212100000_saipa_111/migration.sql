-- Saipa 111 (gleiche Plattform wie Pride): alle Pride-kompatiblen Teile passen auch zum 111
UPDATE "Product"
SET "cars" = array_append("cars", 'saipa-111')
WHERE 'pride' = ANY("cars") AND NOT ('saipa-111' = ANY("cars"));
