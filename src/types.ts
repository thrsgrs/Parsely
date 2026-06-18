/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Candidate {
  id: string; // JobStreet ID (e.g. JS-109324) or safe generated string
  name: string;
  source: string; // "JobStreet"
  job: string;
  birthday: string; // Birthday (Bday)
  address: string;
  workExperience: string; // Chronological history (Company, Title, Duration)
  school: string;
  collegeDegreeAndCourse: string; // Structured degree name and major
  contactInfo: string; // Phone and email address
  dateAdded: string; // Timestamp ISO string for sorting
}

export interface MockJobStreetProfile {
  id: string;
  name: string;
  avatarColor: string;
  job: string;
  birthday: string;
  address: string;
  school: string;
  collegeDegreeAndCourse: string;
  email: string;
  phone: string;
  rawResumeText: string;
}
