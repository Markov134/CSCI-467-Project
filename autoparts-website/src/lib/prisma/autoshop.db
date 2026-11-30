DROP TABLE IF EXISTS people;
DROP TABLE IF EXISTS customer;
DROP TABLE IF EXISTS "admin";
DROP TABLE IF EXISTS product;
DROP TABLE IF EXISTS "order";
DROP TABLE IF EXISTS "label";

DROP TABLE people, customer, "admin", product, "order", "label";

CREATE TABLE people (
	username VARCHAR(30) PRIMARY KEY,
	email VARCHAR(30),
	password VARCHAR(30),
	isAdmin BOOL
);

CREATE TABLE customer (
	username VARCHAR(30) PRIMARY KEY REFERENCES people(username)
);

CREATE TABLE "admin" (
	aid SERIAL PRIMARY KEY,
	username VARCHAR(30) PRIMARY KEY REFERENCES people(username)
);


CREATE TABLE product (
	pid SERIAL PRIMARY KEY,
	pname VARCHAR(100),
	price NUMERIC(10,2),
	stock INT
);

CREATE TABLE "order" (
	oid SERIAL PRIMARY KEY REFERENCES product(price),
	trackNum SERIAL,
	odate DATETIME,
	pname VARCHAR(100) REFERENCES product(pname),
	price NUMERIC(10,2) REFERENCES product(price),
	address VARCHAR(200),
	success BOOl	
);

CREATE TABLE "label" (
	trackNum SERIAL PRIMARY KEY REFERENCES "order"(trackNum),
 	username VARCHAR(30) REFERENCES people(username),
	address VARCHAR(200) REFERENCES "order"(address),
	odate DATETIME REFERENCES "order"(odate)
);


