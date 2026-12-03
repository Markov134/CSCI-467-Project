DROP TABLE IF EXISTS customer, employee, product, "order", encrypt_hello, encrypt_prospect, encrypt_keydata, encrypt_member, encrypt_history CASCADE;

CREATE TABLE customer (
	id SERIAL NOT NULL PRIMARY KEY, 	
	username VARCHAR(50) DEFAULT NULL,
   	city varchar(50) DEFAULT NULL,
  	street varchar(50) DEFAULT NULL,
  	contact varchar(50) DEFAULT NULL
);

CREATE TABLE employee (
	id SERIAL NOT NULL PRIMARY KEY,
  	username VARCHAR(50) DEFAULT NULL,
   	city varchar(50) DEFAULT NULL,
  	street varchar(50) DEFAULT NULL,
  	contact varchar(50) DEFAULT NULL,
	routingnumber VARCHAR(45) DEFAULT NULL,
	accountnumber VARCHAR(45) DEFAULT NULL,
	project SERIAL NOT NULL,
	salary DOUBLE PRECISION NOT NULL

);

CREATE TABLE product (
	number SERIAL NOT NULL PRIMARY KEY,
	description varchar(50) DEFAULT NULL,
  	price NUMERIC(8,2) DEFAULT NULL,
  	weight DOUBLE PRECISION NOT NULL DEFAULT 2.00,
  	pictureURL varchar(50) NOT NULL DEFAULT 'http://blitz.cs.niu.edu/pics/any.jpg'
);

CREATE TABLE "order" (
	id SERIAL NOT NULL PRIMARY KEY,
    title VARCHAR(45) DEFAULT NULL,
    expense DOUBLE PRECISION DEFAULT NULL
);


CREATE TABLE encrypt_hello (
    id SERIAL PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT NULL,
    IP CHAR(39) DEFAULT NULL
);

CREATE TABLE encrypt_prospect (
    id SERIAL NOT NULL PRIMARY KEY,
    userid VARCHAR(50) NOT NULL,
    email VARCHAR(254) DEFAULT NULL,
    code VARCHAR(24) DEFAULT NULL,
    password VARCHAR(100) NOT NULL
);

CREATE TABLE encrypt_keydata (
    id SERIAL NOT NULL PRIMARY KEY,
    algorithm VARCHAR(50),
    keysize INTEGER,
    mode VARCHAR(3),
    ivbytes BYTEA,
    keybytes BYTEA
);

CREATE TABLE encrypt_member (
    id SERIAL NOT NULL PRIMARY KEY,
    email VARCHAR(254),
    IP CHAR(39),
    address VARCHAR(50),
    country VARCHAR(50),
    firstname VARCHAR(50),
    lastname VARCHAR(50),
    type VARCHAR(1),
    userid VARCHAR(50),
    password VARCHAR(100)
);

CREATE TABLE encrypt_history (
    id SERIAL NOT NULL PRIMARY KEY,
    timestamp TIMESTAMP,
    userid_id SERIAL REFERENCES encrypt_member(id),
    filename VARCHAR(256),
    action VARCHAR(1),
    keyid_id SERIAL REFERENCES encrypt_keydata(id),
    IP CHAR(39)
);
