import {SchemaTypeDefinition} from 'sanity'

const settings: SchemaTypeDefinition = {
  title: 'Settings',
  name: 'settings',
  type: 'document',
  groups: [
    {title: 'Work', name: 'work', default: true},
    {title: 'SEO', name: 'seo'},
  ],
  fields: [
    {
      title: 'Work page hover flicker',
      name: 'work_page_flicker',
      type: 'boolean',
      group: 'work',
      initialValue: false,
      description:
        'Off by default. When on, tiles on /work cycle through the overview image and the first three images in the project while hovered. Preview shows this before it is published.',
    },
    {
      title: 'SEO Title',
      name: 'seo_title',
      type: 'string',
      description: 'Title used for search engines and opengraph',
      group: 'seo',
    },
    {
      title: 'SEO Description',
      name: 'seo_description',
      type: 'text',
      description: 'Description used for search engines and opengraph. (max length 400 characters)',
      group: 'seo',
    },
    {
      title: 'SEO Image',
      name: 'seo_image',
      type: 'image',
      description: 'Upload image here if you wish SEO image to be different to project image',
      group: 'seo',
    },
    {
      title: 'Canonical URL',
      name: 'canonical_url',
      type: 'url',
      group: 'seo',
    },
  ],
  preview: {
    select: {
      title: 'fieldName', // Replace 'fieldName' with the field name you want as the title
    },
    prepare(selection) {
      const {title} = selection;
      return {
        title: title || 'SEO Settings', // Fallback title if the field is empty
      };
    },
  },
}

export default settings
