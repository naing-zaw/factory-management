import React from 'react';
import type { FactoryProfile } from '../../types/store';
import { NorthmillMark } from './NorthmillMark';

/** The uploaded factory logo, or the Northmill example mark when none is set. */
export function FactoryMark({ factory, size = 28 }: {factory: FactoryProfile;size?: number;}) {
  if (!factory.logo) return <NorthmillMark size={size} />;
  return (
    <img
      src={factory.logo}
      alt={`${factory.name} logo`}
      className="shrink-0 rounded-[8px] bg-white object-cover"
      style={{ width: size, height: size }} />);


}