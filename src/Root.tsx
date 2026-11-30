import React from 'react';
import {Composition, Folder} from 'remotion';
import {loadBrandFonts} from './brand/fonts';
import {VIDEO} from './lib/video';
import {PipelineCheck} from './scenes/_lab/PipelineCheck';

loadBrandFonts();

export const Root: React.FC = () => (
  <>
    {/* La composition "Showreel" sera enregistrée ici à partir du storyboard. */}
    <Folder name="Lab">
      <Composition id="PipelineCheck" component={PipelineCheck} {...VIDEO} defaultProps={{guides: false}} />
    </Folder>
  </>
);
