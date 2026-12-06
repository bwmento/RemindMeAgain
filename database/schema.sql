-- MySQL dump 10.13  Distrib 8.4.13, for macos15 (arm64)
--
-- Host: localhost    Database: remindmeagain
-- ------------------------------------------------------
-- Server version	8.4.13

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `remindmeagain`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `remindmeagain` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `remindmeagain`;

--
-- Table structure for table `Availability_Responses`
--

DROP TABLE IF EXISTS `Availability_Responses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;

/* 
  checks if table already exists, and removes it if so. Avoids creation of duplicate tables. 
  Also, wrapping statements to modify the table.
*/ 

CREATE TABLE `Availability_Responses` (
  `availability_id` int NOT NULL AUTO_INCREMENT,
  `option_id` int NOT NULL,
  `user_id` int NOT NULL,
  `response` varchar(20) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`availability_id`),
  UNIQUE KEY `option_id` (`option_id`,`user_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `availability_responses_ibfk_1` FOREIGN KEY (`option_id`) REFERENCES `Poll_Options` (`option_id`),
  CONSTRAINT `availability_responses_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `Users` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

/* 
   Creates table "Availability_Responses", with the fields : 
   - availability_id : identifier for each entry,  auto increments
   - option_id       : Pointer to the given poll option selected
   - user_id         : Pointer to user submitting a response 
   - response        : String representing user response, "yes/no/maybe"
   - created_at      : timestamp of response

   Actions taken : 
   - PRIMARY KEY ('availability_id) : 
      sets availability_id as primary key of table, helps algorithms find the correct row of the table during a lookup.
   - UNIQUE KEY 'option_key' ('option_key','user_id') : 
      Ensures a given user cannot enter more than one response to a given poll
   - KEY `user_id` (`user_id`), : 
      Allows seaching algorithms to use user ids as a potential option when searching for a response, user filtering essentially.
   - CONSTRAINT `availability_responses_ibfk_1` FOREIGN KEY (`option_id`) REFERENCES `Poll_Options` (`option_id`) : 
      Sets a constraint on option_id, ensuring that it is always a value already found in Poll_Options. On non-existant option_ids, the code throws it out
   - CONSTRAINT `availability_responses_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `Users` (`user_id`) : 
      Sets a constraint on user_id, ensuring that it always equals the value of a given user from the set Users, similar to previous constraint.

   Ends with wrapping statement to indicate table editing is complete
*/


--
-- Table structure for table `Events`
--

DROP TABLE IF EXISTS `Events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;

/*
  Checks if table events exists, and removes it if so, prevents duplcates
  Wrapping statement for table editing
*/

CREATE TABLE `Events` (
  `event_id` int NOT NULL AUTO_INCREMENT,
  -- Unique identifier assigned to each event
  `owner_id` int NOT NULL,
  -- Pointer to user to whom event belongs
  `title` varchar(255) NOT NULL,
  -- Name/title of event, max size 255 characters, cannot be empty -> (CNBE)
  `description` text,
  -- Notes for a given event, can be empty
  `location` varchar(255) DEFAULT NULL,
  -- Location string, max 255 characters, can be empty -> (CBE)
  `start_time` datetime NOT NULL,
  -- start time for event, cannot be empty
  `end_time` datetime NOT NULL,
  -- end time of event, cannot be empty
  `recurrence_rule` varchar(255) DEFAULT NULL,
  -- String equivalent for repeated events, defaults to empty. Examples = Daily/Weekly/Monthly,. etc
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  -- Timestamp recording of event creation, defaults to current computer time. 
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  -- Updated timestamp for time when event was modified, defaults to current computer time
  PRIMARY KEY (`event_id`),
  -- Primary searching value for a single event, each event has its own unique event_id.
  KEY `owner_id` (`owner_id`),
  -- Searching value for all events of a given user
  CONSTRAINT `events_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `Users` (`user_id`)
  -- Constrains owner_ids to a given user_id, to ensure all events are owned by a user that actually exists in the table.
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
-- Wrapping statements

--
-- Table structure for table `Invitations`
--

DROP TABLE IF EXISTS `Invitations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;

/* Resets table if it already exists, wrapping statements. */

CREATE TABLE `Invitations` (
  `invitation_id` int NOT NULL AUTO_INCREMENT,
  -- Unique value for each invitation in tbe table
  `event_id` int NOT NULL,
  -- Pointer to the event of which this is an invitation to
  `user_id` int NOT NULL,
  -- Pointer to user being invited
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  -- String representing the status of the invitation, defaults to "pending"
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  -- Recorded timestamp of invitation creation
  PRIMARY KEY (`invitation_id`),
  -- Primary searching value for a single given invitation, each invitation has a unique value here
  UNIQUE KEY `event_id` (`event_id`,`user_id`),
  -- Prevents a given user from being given multiple invitations to the same event
  UNIQUE KEY `unique_event_user` (`event_id`,`user_id`),
  -- Helps perform the function of the line above, together these accomplish their goal of one user having only one invitation to a given event
  KEY `user_id` (`user_id`),
  -- Secondary search key, finding all invitations sent to a given user
  CONSTRAINT `invitations_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `Events` (`event_id`),
  -- Constrains the invitation "event_id" field to a value that corresponds to an event that already exists
  CONSTRAINT `invitations_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `Users` (`user_id`)
  -- Constrains the invitation "user_id" to a value that corresponds to a user that already exists
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

-- Wrapping statements

--
-- Table structure for table `Poll_Options`
--

DROP TABLE IF EXISTS `Poll_Options`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;

--Ensures no duplicate tables are made, similar to all tables previous

CREATE TABLE `Poll_Options` (
  `option_id` int NOT NULL AUTO_INCREMENT,
  -- Unique value assigned to each option
  `poll_id` int NOT NULL,
  -- Pointer to the poll to which these Poll_Options belong
  `start_time` datetime NOT NULL,
  -- Timestamp of poll creation, CNBE
  `end_time` datetime NOT NULL,
  -- Timestamp of poll termination, CNBE
  PRIMARY KEY (`option_id`),
  -- Primary search value for finding a single option in a given poll
  KEY `poll_id` (`poll_id`),
  -- Secondary search for all options in a given poll
  CONSTRAINT `poll_options_ibfk_1` FOREIGN KEY (`poll_id`) REFERENCES `Polls` (`poll_id`)
  -- Constrains field "poll_id" to a value that corresponds to a poll that already exists
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--Wrapping statements


--
-- Table structure for table `Polls`
--

DROP TABLE IF EXISTS `Polls`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;

--Wrapping statements, and statements to avoid duplicate tables, same as above

CREATE TABLE `Polls` (
  `poll_id` int NOT NULL AUTO_INCREMENT,
  -- Unique value assigned to each poll, increments per each one
  `event_id` int NOT NULL,
  -- Pointer to the event of which this is a poll for, CNBE
  `created_by` int NOT NULL,
  -- Pointer to user who created the poll, CNBE
  `status` varchar(20) NOT NULL DEFAULT 'open',
  -- String representation of the status of the poll, max characters 255, example "open/closed"
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  -- Timestamp recording of when the poll was made, defaults to current computer time
  PRIMARY KEY (`poll_id`),
  -- Primary searching value for a single poll 
  KEY `event_id` (`event_id`),
  KEY `created_by` (`created_by`),
  -- Secondary searching values for polls of a given event, and polls created by a given user
  CONSTRAINT `polls_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `Events` (`event_id`),
  -- Constrains event_id fields to values that correspond with already existing events
  CONSTRAINT `polls_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `Users` (`user_id`)
  -- Constrains created_by fields to values that correspond with already existing users
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
-- Wrapping statements

--
-- Table structure for table `Reminders`
--

DROP TABLE IF EXISTS `Reminders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;

-- Wrapping statements, plus statements to prevent duplicate tables from being made

CREATE TABLE `Reminders` (
  `reminder_id` int NOT NULL AUTO_INCREMENT,
  -- Unique values assigned to each instance of a reminder, auto increments
  `event_id` int NOT NULL,
  -- Pointer to event that the reminder corresponds to, CNBE
  `user_id` int NOT NULL,
  -- Pointer to user who is being reminded of the event, CNBE
  `reminder_time` datetime NOT NULL,
  -- Trigger time of reminder, for when to remind user, CNBE
  `reminder_type` varchar(50) NOT NULL,
  -- String representation of method of reminding users, max 50 characters, example "email/text/sms", etc, CNBE
  `status` varchar(20) DEFAULT 'pending',
  -- String representation of reminder delievery status, max 20 characters, example "pending/recieved", etc
  PRIMARY KEY (`reminder_id`),
  -- Primary searching value for a given reminder
  KEY `event_id` (`event_id`),
  KEY `user_id` (`user_id`),
  -- Secondary searching values for all reminders of a given event, or all reminders sent to a given user
  CONSTRAINT `reminders_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `Events` (`event_id`),
  -- Constrains event_id field to values that correspond to already existing events
  CONSTRAINT `reminders_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `Users` (`user_id`)
  -- Constrains user_id fields to values that correspond to already existing users
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

-- Wrapping statements

--
-- Table structure for table `RSVPs`
--

DROP TABLE IF EXISTS `RSVPs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;

-- Wrapping statements, and statements to avoid duplicate tables

CREATE TABLE `RSVPs` (
  `rsvp_id` int NOT NULL AUTO_INCREMENT,
  -- Unique identifier for all instances of RSVP
  `event_id` int NOT NULL,
  -- Pointer from this RSVP to the corresponding event, CNBE
  `user_id` int NOT NULL,
  -- Pointer from this RSVP to the user who is sending the RSVFP to an event owner, CNBE
  `status` varchar(20) NOT NULL,
  -- String representation of user response, max characters 20, example "Can Make / Can not make" , CNBE
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  -- Recorded timestamp for time when RSVP was last edited, defaults to current computer time
  PRIMARY KEY (`rsvp_id`),
  -- Primary searching value for a given RSVP
  UNIQUE KEY `event_id` (`event_id`,`user_id`),
  -- Ensures that a given event recieves only one RSVP from a given user
  KEY `user_id` (`user_id`),
  -- Secondary search value for all RSVPs sent from a given user
  CONSTRAINT `rsvps_ibfk_1` FOREIGN KEY (`event_id`) REFERENCES `Events` (`event_id`),
  -- Constrains event_id fields to values that correspond to already existing events
  CONSTRAINT `rsvps_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `Users` (`user_id`)
  -- Constrains user_id fields to values that correspond to already existing users
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

-- Wrapping statements

--
-- Table structure for table `Users`
--

DROP TABLE IF EXISTS `Users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;

-- Wrapping statements, as well as statements that prevent duplicate tables

CREATE TABLE `Users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  -- Unique identifier for all instances of users, auto increments
  `clerk_id` varchar(255) NOT NULL,
  -- String representation of user ID from Clerk, program authenticator, max characters 255, CNBE
  `name` varchar(100) NOT NULL,
  -- String representation of user name, max characters 100, CNBE
  `email` varchar(255) NOT NULL,
  -- String representation of user email, max characters 255, CNBE
  `timezone` varchar(50) DEFAULT 'America/Detroit',
  -- String representation of user timezone, max characters 50, CNBE
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  -- Recorded timestamp of when user was created, defaults to current computer time
  PRIMARY KEY (`user_id`),
  -- Primary searching value for a given user
  UNIQUE KEY `clerk_id` (`clerk_id`)
  -- Ensures that for any given user, there exists only one corresponding clerk_id.
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

// Wrapping statements


/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-09 16:49:16

-- Cleanup section of file, indicates completetion of database
