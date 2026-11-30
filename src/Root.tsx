import React from 'react';
import {Composition, Folder} from 'remotion';
import {loadBrandFonts} from './brand/fonts';
import {VIDEO} from './lib/video';
import {PipelineCheck} from './scenes/_lab/PipelineCheck';
import {Showreel} from './Showreel';

loadBrandFonts();

export const Root: React.FC = () => (
  <>
    <Composition id="Showreel" component={Showreel} {...VIDEO} defaultProps={{guides: false}} />
    <Folder name="Lab">
      <Composition id="PipelineCheck" component={PipelineCheck} {...VIDEO} defaultProps={{guides: false}} />
    </Folder>
  </>
);
