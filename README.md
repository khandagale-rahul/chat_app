# README

This README would normally document whatever steps are necessary to get the
application up and running.

Things you may want to cover:

* Ruby version

* System dependencies

* Configuration

* Database creation

* Database initialization

* How to run the test suite

* Services (job queues, cache servers, search engines, etc.)

* Deployment instructions

* ...


rails g scaffold Group name:string description:string

rails g scaffold GroupMember group_id:integer user_id:integer

rails g scaffold Message group_id:integer sender_id:integer message:text