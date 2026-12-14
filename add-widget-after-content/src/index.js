import { registerPlugin } from '@wordpress/plugins';
import { PluginDocumentSettingPanel } from '@wordpress/edit-post';
import { ToggleControl } from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

const settings = window.awacSettings || {};
const excludedPostTypes = settings.excludedPostTypes || [];
const excludedPostFormats = settings.excludedPostFormats || [];

/**
 * Determines whether the widget-after-content panel should be hidden for a
 * given post type and post format.
 *
 * @param {string} postType Current post type slug.
 * @param {string} [format]  Current post format slug. Defaults to 'standard' when unset.
 * @return {boolean} True if the post type or format is excluded.
 */
function isExcluded(postType, format) {
	if (excludedPostTypes.includes(postType)) {
		return true;
	}
	return excludedPostFormats.includes(format || 'standard');
}

/**
 * Edit component for the document settings panel. Renders a toggle that
 * controls the `_awac_hide_widget` post meta, unless the current post type
 * or format is excluded via plugin settings.
 *
 * @return {JSX.Element|null} The settings panel, or null when excluded.
 */
function Edit() {
	const postType = useSelect(
		(select) => select('core/editor').getCurrentPostType(),
		[]
	);
	const format = useSelect(
		(select) =>
			select('core/editor').getEditedPostAttribute('format'),
		[]
	);
	const meta = useSelect(
		(select) =>
			select('core/editor').getEditedPostAttribute('meta') || {},
		[]
	);
	const { editPost } = useDispatch('core/editor');

	if (isExcluded(postType, format)) {
		return null;
	}

	const hideWidget = Boolean(meta._awac_hide_widget);

	return (
		<PluginDocumentSettingPanel
			name="awac-settings"
			title={
				settings.strings?.title ||
				__('Widget After Content', 'add-widget-after-content')
			}
		>
			<ToggleControl
				label={
					settings.strings?.label ||
					__(
						'Remove widget after content for this post.',
						'add-widget-after-content'
					)
				}
				checked={hideWidget}
				onChange={(value) =>
					editPost({
						meta: { ...meta, _awac_hide_widget: value },
					})
				}
			/>
		</PluginDocumentSettingPanel>
	);
}

registerPlugin('add-widget-after-content', {
	icon: 'dashboard',
	render: Edit,
});
