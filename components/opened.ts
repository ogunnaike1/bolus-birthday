'use client';
import { createContext } from 'react';

/** True once the guest is past the cover. */
export const Opened = createContext(false);

/** True once this phone has sent a reply. */
export const Replied = createContext(false);
