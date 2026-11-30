import React from 'react';
import {Composition, Folder} from 'remotion';
import {loadBrandFonts} from './brand/fonts';
import {VIDEO} from './lib/video';
import {PipelineCheck} from './scenes/_lab/PipelineCheck';
import {Showreel} from './Showreel';
import {NouvelleDimension} from './dimension/NouvelleDimension';

loadBrandFonts();

export const Root: React.FC = () => (
  <>
    <Composition id="Showreel" component={Showreel} {...VIDEO} defaultProps={{guides: false}} />
    {/* Film publicitaire 30 s — « Donnez une nouvelle dimension à votre communication » */}
    <Composition id="NouvelleDimension" component={NouvelleDimension} width={1920} height={1080} fps={60} durationInFrames={1800} defaultProps={{guides: false}} />
    <Folder name="Lab">
      <Composition id="PipelineCheck" component={PipelineCheck} {...VIDEO} defaultProps={{guides: false}} />
    </Folder>
  </>
);
