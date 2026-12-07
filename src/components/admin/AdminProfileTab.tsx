import React, { useEffect, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { DEFAULT_CENTER_CONTENT } from '../../data/defaults';
import { CenterContent } from '../../types/mtunzaafya';

export function AdminProfileTab() {
  const {
    language,
    adminProfile,
    centerContent,
    updateAdminProfile,
    updateCenterContent,
  } = useStore();
  const isEn = language === 'en';

  const [profName, setProfName] = useState(adminProfile.fullName);
  const [profRole, setProfRole] = useState(adminProfile.role);
  const [profLocation, setProfLocation] = useState(adminProfile.location);
  const [profPhone, setProfPhone] = useState(adminProfile.phone);
  const [profEmail, setProfEmail] = useState(adminProfile.email);
  const [isSavingProf, setIsSavingProf] = useState(false);
  const [profSavedMsg, setProfSavedMsg] = useState(false);
  const [profError, setProfError] = useState('');

  const [contentForm, setContentForm] = useState<CenterContent>(centerContent);
  const [isSavingContent, setIsSavingContent] = useState(false);
  const [contentSavedMsg, setContentSavedMsg] = useState(false);
  const [contentError, setContentError] = useState('');

  useEffect(() => {
    setProfName(adminProfile.fullName);
    setProfRole(adminProfile.role);
    setProfLocation(adminProfile.location);
    setProfPhone(adminProfile.phone);
    setProfEmail(adminProfile.email);
  }, [adminProfile]);

  useEffect(() => {
    setContentForm(centerContent);
  }, [centerContent]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingProf) return;
    setProfError('');
    setIsSavingProf(true);
    try {
      await updateAdminProfile({
        fullName: profName.trim(),
        role: profRole.trim(),
        location: profLocation.trim(),
        phone: profPhone.trim(),
        email: profEmail.trim(),
      });
      setProfSavedMsg(true);
      window.setTimeout(() => setProfSavedMsg(false), 2500);
    } catch (err) {
      setProfError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to save personal details.'
            : 'Imeshindwa kuhifadhi taarifa.'
      );
    } finally {
      setIsSavingProf(false);
    }
  };

  const handleSaveCenterContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingContent) return;
    setContentError('');
    setIsSavingContent(true);
    try {
      await updateCenterContent({
        ...contentForm,
        centerName: contentForm.centerName.trim() || 'MTUNZAAFYA',
      });
      setContentSavedMsg(true);
      window.setTimeout(() => setContentSavedMsg(false), 2500);
    } catch (err) {
      setContentError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to save center content.'
            : 'Imeshindwa kuhifadhi maudhui.'
      );
    } finally {
      setIsSavingContent(false);
    }
  };

  return (
    <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <div className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-5">
        <div>
          <h2 className="font-headline text-title-lg text-light-on-surface">
            {isEn
              ? 'Admin Personal & Contact Info'
              : 'Taarifa Binafsi & Mawasiliano ya Admin'}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {isEn
              ? 'Edit your name, role, location, phone number, and email. Location, phone, and email appear in the Health Center footer.'
              : 'Hariri jina, cheo, mahali (location), namba ya simu, na barua pepe (email). Location, simu na email zitaonekana kwenye footer ya kituo.'}
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              {isEn ? 'Admin Full Name' : 'Jina Kamili la Admin'}
            </span>
            <input
              type="text"
              required
              value={profName}
              onChange={(e) => setProfName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              {isEn ? 'Role / Specialty' : 'Cheo / Nafasi'}
            </span>
            <input
              type="text"
              required
              value={profRole}
              onChange={(e) => setProfRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              {isEn
                ? 'Location (Shown in Footer)'
                : 'Mahali / Location (Inaonekana Kwenye Footer)'}
            </span>
            <input
              type="text"
              required
              value={profLocation}
              onChange={(e) => setProfLocation(e.target.value)}
              placeholder="Mfano: Kariakoo, Mtaa wa Msimbazi, Dar es Salaam"
              className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              {isEn
                ? 'Phone Number (Footer)'
                : 'Namba ya Simu / Mawasiliano (Footer)'}
            </span>
            <input
              type="text"
              required
              value={profPhone}
              onChange={(e) => setProfPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-mono text-mono-md"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-light-on-surface">
              {isEn ? 'Email Address (Footer)' : 'Barua Pepe / Email (Footer)'}
            </span>
            <input
              type="email"
              required
              value={profEmail}
              onChange={(e) => setProfEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
            />
          </label>

          {profError && (
            <p className="p-2.5 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm">
              {profError}
            </p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isSavingProf}
              className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
            >
              {isSavingProf
                ? isEn
                  ? 'Saving...'
                  : 'Inahifadhi...'
                : isEn
                  ? 'Save Personal Info'
                  : 'Hifadhi Taarifa Binafsi'}
            </button>
            {profSavedMsg && (
              <span className="font-label text-label-sm text-light-secondary">
                {isEn ? 'Personal details saved!' : 'Taarifa zimehifadhiwa!'}
              </span>
            )}
          </div>
        </form>
      </div>

      <div className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {isEn
                ? 'Customize Health Center Content'
                : 'Hariri Maudhui ya Kituo cha Afya Mtandaoni'}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {isEn
                ? 'Edit the center name, slogans, welcome screen messages, and unit descriptions in both Swahili and English.'
                : 'Hariri jina la kituo, kaulimbiu, maneno ya ukaribisho, na maelezo ya Kisukari na Presha kwa Kiswahili na Kiingereza.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setContentForm(DEFAULT_CENTER_CONTENT)}
            className="px-3.5 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-variant cursor-pointer"
          >
            {isEn ? 'Reset Defaults' : 'Rejesha ya Awali'}
          </button>
        </div>

        <form onSubmit={handleSaveCenterContent} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">
              {isEn ? 'Health Center Name' : 'Jina la Kituo cha Afya'}
            </span>
            <input
              type="text"
              required
              value={contentForm.centerName}
              onChange={(e) =>
                setContentForm((prev) => ({
                  ...prev,
                  centerName: e.target.value,
                }))
              }
              className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Kaulimbiu (SW)
              </span>
              <input
                type="text"
                required
                value={contentForm.sloganSw}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    sloganSw: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Slogan (EN)
              </span>
              <input
                type="text"
                required
                value={contentForm.sloganEn}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    sloganEn: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Kichwa cha Ukaribisho (SW)
              </span>
              <input
                type="text"
                required
                value={contentForm.welcomeTitleSw}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    welcomeTitleSw: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Welcome Headline (EN)
              </span>
              <input
                type="text"
                required
                value={contentForm.welcomeTitleEn}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    welcomeTitleEn: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Ujumbe wa Ukaribisho (SW)
              </span>
              <textarea
                rows={3}
                required
                value={contentForm.welcomeSubtitleSw}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    welcomeSubtitleSw: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Welcome Subtitle (EN)
              </span>
              <textarea
                rows={3}
                required
                value={contentForm.welcomeSubtitleEn}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    welcomeSubtitleEn: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Maelezo ya Kisukari (SW)
              </span>
              <textarea
                rows={2}
                required
                value={contentForm.kisukariDescSw}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    kisukariDescSw: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Diabetes Unit Description (EN)
              </span>
              <textarea
                rows={2}
                required
                value={contentForm.kisukariDescEn}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    kisukariDescEn: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Maelezo ya Presha (SW)
              </span>
              <textarea
                rows={2}
                required
                value={contentForm.pressureDescSw}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    pressureDescSw: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Blood Pressure Unit Description (EN)
              </span>
              <textarea
                rows={2}
                required
                value={contentForm.pressureDescEn}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    pressureDescEn: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Kichwa cha Ndani ya Kituo (SW)
              </span>
              <input
                type="text"
                required
                value={contentForm.heroTitleSw}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    heroTitleSw: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Center Hero Title (EN)
              </span>
              <input
                type="text"
                required
                value={contentForm.heroTitleEn}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    heroTitleEn: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Maelezo ya Ndani ya Kituo (SW)
              </span>
              <textarea
                rows={2}
                required
                value={contentForm.heroDescSw}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    heroDescSw: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">
                Center Hero Description (EN)
              </span>
              <textarea
                rows={2}
                required
                value={contentForm.heroDescEn}
                onChange={(e) =>
                  setContentForm((prev) => ({
                    ...prev,
                    heroDescEn: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2 rounded border border-light-outline bg-light-surface-container-lowest font-body text-body-md"
              />
            </label>
          </div>

          {contentError && (
            <p className="p-2.5 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm">
              {contentError}
            </p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isSavingContent}
              className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
            >
              {isSavingContent
                ? isEn
                  ? 'Saving...'
                  : 'Inahifadhi...'
                : isEn
                  ? 'Save Center Content'
                  : 'Hifadhi Maudhui ya Kituo'}
            </button>
            {contentSavedMsg && (
              <span className="font-label text-label-sm text-light-secondary">
                {isEn ? 'Center content updated!' : 'Maudhui yamehifadhiwa!'}
              </span>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
