// Copyright 2026 The Oppia Authors. All Rights Reserved.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS-IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * @fileoverview Module for editing and previewing a blog post.
 */

import {CommonModule} from '@angular/common';
import {NgModule} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import {TranslateModule} from '@ngx-translate/core';

import {SharedFormsModule} from 'components/forms/shared-forms.module';
import {MaterialModule} from 'modules/material.module';
import {RichTextComponentsModule} from 'rich_text_components/rich-text-components.module';
import {RteHelperService} from 'services/rte-helper.service';
import {SharedBlogComponentsModule} from '../shared-blog-components.module';
import {BlogPostEditorComponent} from 'pages/blog-dashboard-page/blog-post-editor/blog-post-editor.component';
import {UploadBlogPostThumbnailModalComponent} from 'pages/blog-dashboard-page/modal-templates/upload-blog-post-thumbnail-modal.component';
import {BlogCardPreviewModalComponent} from 'pages/blog-dashboard-page/modal-templates/blog-card-preview-modal.component';
import {UploadBlogPostThumbnailComponent} from 'pages/blog-dashboard-page/modal-templates/upload-blog-post-thumbnail.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    MaterialModule,
    MatButtonToggleModule,
    TranslateModule,
    RichTextComponentsModule,
    SharedFormsModule,
    SharedBlogComponentsModule,
  ],
  declarations: [
    BlogPostEditorComponent,
    UploadBlogPostThumbnailModalComponent,
    BlogCardPreviewModalComponent,
    UploadBlogPostThumbnailComponent,
  ],
  providers: [RteHelperService],
})
export class BlogPostEditorModule {
  readonly tab = BlogPostEditorComponent;
}
