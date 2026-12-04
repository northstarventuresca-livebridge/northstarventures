CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,salt TEXT NOT NULL,hash TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'customer',created TEXT NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS one_admin ON users(role) WHERE role='admin';
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS inventory(id INTEGER PRIMARY KEY CHECK(id=1),bars INTEGER NOT NULL DEFAULT 0,uplights INTEGER NOT NULL DEFAULT 0,sandbags INTEGER NOT NULL DEFAULT 0,controllers INTEGER NOT NULL DEFAULT 0,fog INTEGER NOT NULL DEFAULT 0);
INSERT OR IGNORE INTO inventory(id) VALUES(1);
CREATE TABLE IF NOT EXISTS bookings(id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id),package TEXT NOT NULL,start TEXT NOT NULL,end TEXT NOT NULL,location TEXT NOT NULL,service TEXT NOT NULL,fog INTEGER NOT NULL,price INTEGER NOT NULL,signature TEXT NOT NULL,agreement TEXT NOT NULL,created TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'requested',bars INTEGER NOT NULL,uplights INTEGER NOT NULL,sandbags INTEGER NOT NULL,controllers INTEGER NOT NULL,notes TEXT NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS booking_dates ON bookings(status,start,end);
CREATE TRIGGER IF NOT EXISTS safe_approval BEFORE UPDATE OF status ON bookings WHEN NEW.status='approved' AND OLD.status!='approved' BEGIN
SELECT CASE WHEN EXISTS (
WITH RECURSIVE days(d) AS (SELECT NEW.start UNION ALL SELECT date(d,'+1 day') FROM days WHERE d<NEW.end)
SELECT 1 FROM days CROSS JOIN inventory i WHERE i.id=1 AND (
NEW.bars+(SELECT COALESCE(SUM(bars),0) FROM bookings b WHERE b.status='approved' AND b.id!=NEW.id AND b.start<=d AND b.end>=d)>i.bars OR
NEW.uplights+(SELECT COALESCE(SUM(uplights),0) FROM bookings b WHERE b.status='approved' AND b.id!=NEW.id AND b.start<=d AND b.end>=d)>i.uplights OR
NEW.sandbags+(SELECT COALESCE(SUM(sandbags),0) FROM bookings b WHERE b.status='approved' AND b.id!=NEW.id AND b.start<=d AND b.end>=d)>i.sandbags OR
NEW.controllers+(SELECT COALESCE(SUM(controllers),0) FROM bookings b WHERE b.status='approved' AND b.id!=NEW.id AND b.start<=d AND b.end>=d)>i.controllers OR
NEW.fog+(SELECT COALESCE(SUM(fog),0) FROM bookings b WHERE b.status='approved' AND b.id!=NEW.id AND b.start<=d AND b.end>=d)>i.fog
)) THEN RAISE(ABORT,'Insufficient inventory for selected dates') END;
END;